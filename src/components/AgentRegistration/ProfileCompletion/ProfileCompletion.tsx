"use client";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/core/button";
import { FormInput } from "@/components/core/common";
import { apiPathAgentRegister, apiPathOption } from "@/config/constants";
import { useGetQuery } from "@/hooks";
import { getLocalizedErrorMessage } from "@/utils/apiErrors";
import axios from "axios";
import {
  ApiAgentAddressConflict,
  ApiAgentRegisterConflict,
  ApiAgentRegisterStatus,
  ApiOptionLists,
} from "need4deed-sdk";
import { useCheckPLZ } from "@/hooks/use-check-plz";
import { useCurrentUserQuery } from "@/hooks/useCurrentUser";
import { AgentMembershipStatus, ApiAgentRegister, ApiAgentRegisterNew, ApiAgentRegisterResponse } from "../types";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { registerPath, validateCompletionStep } from "../helpers";
import { ProgressBar } from "../ProgressBar";
import { AddressStep } from "../steps/AddressStep";
import { OrgInfoStep } from "../steps/OrgInfoStep";
import { ServicesStep } from "../steps/ServicesStep";
import {
  Actions,
  Card,
  ErrorBanner,
  FieldLabel,
  FieldWrapper,
  PageSubtitle,
  PageTitle,
  StepDescription,
  StepTitle,
  SuccessText,
  SuccessTitle,
  SuccessWrapper,
  Wrapper,
} from "../styled";
import { defaultProfileCompletionData, DomainOptions, ProfileCompletionData, TOTAL_COMPLETION_STEPS } from "../types";
import { DomainChoice } from "./DomainChoice";
import { CheckMark, MatchBanner, MatchActions, MatchListCopy, MatchRow } from "./styled";
import { useAgentAddressLookup } from "./useAgentAddressLookup";
import { useGetRegistrationOrganizations } from "@/hooks/useGetRegistrationOrganizations";
import { useRouteLang } from "@/hooks/use-route-lang";
import { setAuthHint } from "@/utils/helpers";
import { canonicalOperator } from "@/utils/match-operators";

function buildNewAgent(formData: ProfileCompletionData, organizationId?: number): ApiAgentRegisterNew {
  return {
    title: formData.organizationName,
    organizationId,
    typeId: formData.organizationType || undefined,
    info: formData.about || undefined,
    website: formData.website || undefined,
    serviceIds: formData.services.length > 0 ? formData.services : undefined,
    addressStreet: formData.addressStreet || undefined,
    addressPostcode: formData.addressPostcode || undefined,
    languages: formData.clientLanguageIds.length > 0 ? formData.clientLanguageIds : undefined,
  };
}

export function ProfileCompletion() {
  const { t } = useTranslation();
  const lang = useRouteLang();
  const router = useRouter();
  const token = useSearchParams().get("token");

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<ProfileCompletionData>(defaultProfileCompletionData);
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileCompletionData, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pending, setPending] = useState(false);
  const [submittedRegistration, setSubmittedRegistration] = useState<ApiAgentRegisterStatus | null>(null);
  const { data: currentUser } = useCurrentUserQuery(true);
  const hasAccess = Boolean(token);
  const accessMissing = !token;
  const registrationQuery = useGetQuery<ApiAgentRegisterStatus>({
    queryKey: ["agent-register-status", token ?? "session"],
    apiPath: registerPath(`${apiPathAgentRegister}/status`, token),
    enabled: hasAccess,
    staleTime: 0,
    toastOnError: false,
  });
  const registration = submittedRegistration ?? registrationQuery.data;
  const domainQuery = useGetQuery<DomainOptions>({
    queryKey: ["agent-register-domain", token ?? "session"],
    apiPath: registerPath(`${apiPathAgentRegister}/domain`, token),
    enabled: hasAccess,
    staleTime: 0,
    toastOnError: false,
  });
  const domainOptions = domainQuery.data;
  const [createNew, setCreateNew] = useState(false);
  const showDomainChoice = !createNew;
  const [conflict, setConflict] = useState<ApiAgentAddressConflict | null>(null);
  const errorBannerRef = useRef<HTMLDivElement>(null);

  const { data: optionLists } = useGetQuery<ApiOptionLists>({
    queryKey: ["options"],
    apiPath: apiPathOption,
  });
  const {
    organizations,
    isLoading: isOperatorListLoading,
    isError: isOperatorListError,
  } = useGetRegistrationOrganizations(token, hasAccess);
  const operatorListState = isOperatorListError ? "error" : isOperatorListLoading ? "loading" : "ready";
  const operatorTitles = organizations.map((organization) => organization.title);
  const operatorTitle = canonicalOperator(
    organizations.map((organization) => organization.title),
    formData.operator,
  );
  const operatorId = organizations.find((organization) => organization.title === operatorTitle)?.id;

  const { matches, selectedAgent, showBanner, selectMatch, dismissMatch } = useAgentAddressLookup(
    formData.addressStreet,
    token,
    hasAccess,
    (m) => m.title && update({ addressStreet: m.title }),
  );

  const plz = useCheckPLZ(formData.addressPostcode);

  const startNewAgent = (traegerTitle: string) => {
    setFormData((prev) => ({ ...prev, operator: traegerTitle }));
    setCreateNew(true);
    setStep(1);
  };

  const showSubmitError = useCallback((message: string) => {
    setSubmitError(message);
    requestAnimationFrame(() => {
      errorBannerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }, []);

  useEffect(() => {
    if (accessMissing) showSubmitError(t("agentRegistration.errors.missingToken"));
  }, [accessMissing, t, showSubmitError]);

  const update = (fields: Partial<ProfileCompletionData>) => {
    setFormData((prev) => ({ ...prev, ...fields }));
    const touchedKeys = Object.keys(fields) as (keyof ProfileCompletionData)[];
    if (touchedKeys.some((k) => errors[k])) {
      setErrors((prev) => {
        const next = { ...prev };
        touchedKeys.forEach((k) => delete next[k]);
        return next;
      });
    }
  };

  const submit = async (body: ApiAgentRegister) => {
    if (!hasAccess) {
      showSubmitError(t("agentRegistration.errors.missingToken"));
      return;
    }
    setSubmitError(null);
    setConflict(null);
    setIsSubmitting(true);
    try {
      const { data } = await axios.post<{ message: string; data: ApiAgentRegisterResponse }>(
        registerPath(apiPathAgentRegister, token),
        body,
      );
      const status = data?.data?.membershipStatus;
      if (status === AgentMembershipStatus.PENDING) {
        setPending(true);
        return;
      }
      setAuthHint();
      router.push(ROUTES.dashboard(lang));
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        const data = err.response.data as Partial<ApiAgentRegisterConflict> | undefined;
        if (data?.conflict === "registered" && data.agentId && data.membershipStatus) {
          setSubmittedRegistration({
            registered: true,
            agentId: data.agentId,
            membershipStatus: data.membershipStatus,
          });
          return;
        }
        if (data?.conflict === "address" && data.agentId) {
          setConflict({
            conflict: "address",
            agentId: data.agentId,
            agentTitle: data.agentTitle,
          });
          return;
        }
      }
      showSubmitError(getLocalizedErrorMessage(err, t));
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitJoin = (agentId: number) => submit({ agentId });

  const submitAtSharedAddress = () =>
    submit({ agent: { ...buildNewAgent(formData, operatorId), confirmSharedAddress: true } });

  const handleSubmit = () => {
    if (selectedAgent) {
      submitJoin(selectedAgent.id);
      return;
    }
    const stepErrors = validateCompletionStep(step, formData, t, operatorTitles, operatorListState);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    if (plz.blocksSubmit) {
      setStep(1);
      return;
    }
    submit({ agent: buildNewAgent(formData, operatorId) });
  };

  const handleNext = () => {
    const stepErrors = validateCompletionStep(step, formData, t, operatorTitles, operatorListState);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setStep((s) => s + 1);
  };

  const handleBack = () => {
    setErrors({});
    if (step === 1) {
      setCreateNew(false);
      return;
    }
    setStep((s) => s - 1);
  };

  if (pending || (registration?.registered && registration.membershipStatus === AgentMembershipStatus.PENDING)) {
    return (
      <Wrapper>
        <Card>
          <SuccessWrapper>
            <SuccessTitle>{t("agentRegistration.pending.title")}</SuccessTitle>
            <SuccessText>{t("agentRegistration.pending.description")}</SuccessText>
          </SuccessWrapper>
        </Card>
      </Wrapper>
    );
  }

  if (registration?.registered) {
    return (
      <Wrapper>
        <Card>
          <SuccessWrapper>
            <SuccessTitle>{t("agentRegistration.completed.title")}</SuccessTitle>
            <SuccessText>
              {registration.agentTitle
                ? t("agentRegistration.completed.namedDescription", { name: registration.agentTitle })
                : t("agentRegistration.completed.description")}
            </SuccessText>
            <Button
              text={t("agentRegistration.completed.continue")}
              onClick={() => router.replace((currentUser ? ROUTES.dashboard : ROUTES.login)(lang))}
            />
          </SuccessWrapper>
        </Card>
      </Wrapper>
    );
  }

  if (
    !hasAccess ||
    registrationQuery.isLoading ||
    domainQuery.isLoading ||
    registrationQuery.isError ||
    !registration
  ) {
    const error = accessMissing
      ? t("agentRegistration.errors.missingToken")
      : registrationQuery.isError
        ? axios.isAxiosError(registrationQuery.error) && registrationQuery.error.response?.status === 401
          ? t("agentRegistration.errors.missingToken")
          : getLocalizedErrorMessage(registrationQuery.error, t)
        : null;
    return (
      <Wrapper>
        <Card>
          {error ? (
            <ErrorBanner role="alert">{error}</ErrorBanner>
          ) : (
            <SuccessText role="status">{t("agentRegistration.completed.checking")}</SuccessText>
          )}
        </Card>
      </Wrapper>
    );
  }

  const isJoining = !!selectedAgent;
  const isLastStep = step === TOTAL_COMPLETION_STEPS;
  const tokenMissing = !hasAccess;

  return (
    <Wrapper>
      <Card>
        <PageTitle>{t("agentRegistration.completion.title")}</PageTitle>
        <PageSubtitle>{t("agentRegistration.completion.subtitle")}</PageSubtitle>

        {!!token && !submitError && (
          <MatchBanner $matched role="status">
            <CheckMark>✓</CheckMark>
            <span>{t("agentRegistration.completion.emailConfirmed")}</span>
          </MatchBanner>
        )}

        {!isJoining && !showDomainChoice && <ProgressBar currentStep={step} totalSteps={TOTAL_COMPLETION_STEPS} />}

        {submitError && <ErrorBanner ref={errorBannerRef}>{submitError}</ErrorBanner>}

        {conflict && (
          <>
            <MatchBanner $matched={false} role="alert">
              <span>
                {t(`agentRegistration.completion.addressTaken${conflict.agentTitle ? "Named" : ""}`, {
                  name: conflict.agentTitle,
                })}{" "}
                {t("agentRegistration.completion.joinDescription")}
              </span>
            </MatchBanner>
            <MatchActions>
              <Button
                text={t("agentRegistration.completion.joinInstead")}
                onClick={() => submitJoin(conflict.agentId)}
              />
              <Button
                text={t("agentRegistration.completion.createAtSharedAddress")}
                onClick={submitAtSharedAddress}
                disabled={isSubmitting || plz.blocksSubmit}
                backgroundcolor="var(--color-white)"
                textColor="var(--color-aubergine)"
                border="var(--border-width-medium) solid var(--color-aubergine)"
              />
              <Button
                text={t("agentRegistration.completion.editDetails")}
                onClick={() => setConflict(null)}
                backgroundcolor="var(--color-white)"
                textColor="var(--color-aubergine)"
                border="var(--border-width-medium) solid var(--color-aubergine)"
              />
            </MatchActions>
          </>
        )}

        {showDomainChoice && (
          <DomainChoice
            options={domainOptions ?? { domain: "", organizations: [], agents: [] }}
            chosenTraegerTitle={formData.operator}
            organizations={organizations}
            onJoin={submitJoin}
            onCreate={startNewAgent}
            isSubmitting={isSubmitting}
          />
        )}

        {!showDomainChoice &&
          step === 1 &&
          (isJoining ? (
            <div>
              <StepTitle>{t("agentRegistration.completion.joinTitle")}</StepTitle>
              <MatchBanner $matched>
                <CheckMark>✓</CheckMark>
                <span>
                  {selectedAgent?.title
                    ? t("agentRegistration.completion.joiningOrg", { name: selectedAgent.title })
                    : t("agentRegistration.completion.joiningUnnamedOrg")}
                </span>
              </MatchBanner>
              <StepDescription>{t("agentRegistration.completion.joinDescription")}</StepDescription>
              <MatchActions>
                <Button
                  text={t("agentRegistration.completion.createInstead")}
                  onClick={dismissMatch}
                  backgroundcolor="var(--color-white)"
                  textColor="var(--color-aubergine)"
                  border="var(--border-width-medium) solid var(--color-aubergine)"
                />
              </MatchActions>
            </div>
          ) : (
            <div>
              <StepTitle>{t("agentRegistration.steps.address.title")}</StepTitle>
              <StepDescription>{t("agentRegistration.steps.address.description")}</StepDescription>
              <FieldWrapper>
                <FieldLabel>{t("agentRegistration.fields.addressStreet")}</FieldLabel>
                <FormInput
                  value={formData.addressStreet}
                  onInputChange={(v) => update({ addressStreet: v })}
                  placeHolder={t("agentRegistration.fields.addressStreet")}
                  errors={errors.addressStreet ? [errors.addressStreet] : []}
                />
                {showBanner && (
                  <>
                    <MatchListCopy>
                      {t("agentRegistration.completion.matchesFound", { count: matches.length })}
                    </MatchListCopy>
                    {matches.map((agent) => (
                      <MatchRow key={agent.id} type="button" onClick={() => selectMatch(agent)}>
                        {agent.title ?? t("agentRegistration.completion.unnamedMatch")}
                      </MatchRow>
                    ))}
                    <MatchActions>
                      <Button text={t("agentRegistration.completion.skip")} onClick={dismissMatch} />
                    </MatchActions>
                  </>
                )}
              </FieldWrapper>
              <AddressStep data={formData} onChange={update} errors={errors} hideStreet plzStatus={plz.status} />
            </div>
          ))}

        {!showDomainChoice && !isJoining && step === 2 && (
          <OrgInfoStep
            data={formData}
            onChange={update}
            errors={errors}
            optionLists={optionLists}
            operatorTitles={operatorTitles}
          />
        )}
        {!showDomainChoice && !isJoining && step === 3 && (
          <ServicesStep data={formData} onChange={update} optionLists={optionLists} />
        )}

        {!showDomainChoice && (
          <Actions>
            {!isJoining ? (
              <Button
                text={t("agentRegistration.back")}
                backgroundcolor="var(--color-white)"
                textColor="var(--color-aubergine)"
                border="1px solid var(--color-aubergine)"
                onClick={handleBack}
                disabled={isSubmitting}
              />
            ) : (
              <div />
            )}

            {isJoining || isLastStep ? (
              <Button
                text={isJoining ? t("agentRegistration.completion.requestToJoin") : t("agentRegistration.submit")}
                backgroundcolor="var(--color-aubergine)"
                textColor="var(--color-white)"
                onClick={handleSubmit}
                disabled={isSubmitting || tokenMissing}
              />
            ) : (
              <Button
                text={t("agentRegistration.next")}
                backgroundcolor="var(--color-aubergine)"
                textColor="var(--color-white)"
                onClick={handleNext}
                disabled={tokenMissing || (step === 1 && (showBanner || plz.blocksSubmit))}
              />
            )}
          </Actions>
        )}
      </Card>
    </Wrapper>
  );
}
