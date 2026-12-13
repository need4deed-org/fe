"use client";

import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/core/button";
import { apiPathOption } from "@/config/constants";
import { useRegisterVolunteer } from "@/hooks/useRegisterVolunteer";
import { useRouteLang } from "@/hooks/use-route-lang";
import { setAuthHint } from "@/utils/helpers";
import { zodResolver } from "@hookform/resolvers/zod";
import { ApiOptionLists, ApiVolunteerRegisterNew, DocumentStatusType } from "need4deed-sdk";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { ProgressBar } from "../ProgressBar";
import { AddressStep } from "../steps/AddressStep";
import { AvailabilityStep } from "../steps/AvailabilityStep";
import { CertificateStep } from "../steps/CertificateStep";
import { Actions, Card, ErrorBanner, PageSubtitle, PageTitle, StepDescription, StepTitle, Wrapper } from "../styled";
import { DefaultVolunteerRegistrationData, defaultVolunteerRegistrationData, TOTAL_COMPLETION_STEPS } from "../types";
import { createVolunteerRegistrationSchema, STEP_FIELDS } from "../volunteerRegistrationSchema";
import { useGetQuery } from "@/hooks";
import { useCheckPLZ } from "@/hooks/use-check-plz";
import { formToApiAvailability } from "@/components/Dashboard/Profile/sections/VolunteerProfile/availabilityUtils";
import { createMapping } from "@/components/Dashboard/Profile/sections/VolunteerProfile/mappingUtils";
import {
  mapToApiItems,
  transformLanguagesToApi,
} from "@/components/Dashboard/Profile/sections/VolunteerProfile/transformers";
import { ApiLanguageOption } from "@/components/Dashboard/Profile/sections/VolunteerProfile/hooks";

export function ProfileCompletion() {
  const { t } = useTranslation();
  const router = useRouter();
  const lang = useRouteLang();
  const token = useSearchParams().get("token");

  const [step, setStep] = useState(1);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const errorBannerRef = useRef<HTMLDivElement>(null);

  const { data: optionLists } = useGetQuery<ApiOptionLists>({
    queryKey: ["options"],
    apiPath: apiPathOption,
  });

  const languageMapping = useMemo(
    () => createMapping(optionLists?.language as ApiLanguageOption[]),
    [optionLists?.language],
  );
  const activityMapping = useMemo(
    () => createMapping(optionLists?.activity as ApiLanguageOption[]),
    [optionLists?.activity],
  );
  const skillMapping = useMemo(() => createMapping(optionLists?.skill as ApiLanguageOption[]), [optionLists?.skill]);

  const leadMapping = useMemo(
    () => createMapping(optionLists?.lead_from as ApiLanguageOption[]),
    [optionLists?.lead_from],
  );
  const processCertOfGoodConduct = (value: boolean | undefined) => {
    if (value) return DocumentStatusType.YES;
    else return DocumentStatusType.NO;
  };
  const processCertOfMeaslesCert = (value: boolean | undefined) => {
    if (value) return DocumentStatusType.YES;
    else return DocumentStatusType.NO;
  };

  const formToApiVolunteer = (value: DefaultVolunteerRegistrationData): ApiVolunteerRegisterNew => ({
    addressPostcode: value.addressPostcode,
    locations: value.locations.map((id) => ({ id })),
    languages: transformLanguagesToApi(value.languages, languageMapping),
    availability: formToApiAvailability(value.availability),
    activities: mapToApiItems(value.activities.map(String), activityMapping),
    skills: mapToApiItems(value.skills.map(String), skillMapping),
    leadFrom: mapToApiItems(value.leadFrom.map(String), leadMapping),
    goodConductCertificate: processCertOfGoodConduct(value.goodConductCertificate),
    measlesVaccination: processCertOfMeaslesCert(value.measlesVaccination),
    comments: value.comments,
  });

  const registerMutation = useRegisterVolunteer({
    token,
    onSuccess: () => {
      setAuthHint();
      router.push(ROUTES.dashboard(lang));
    },
  });

  const formVolunteer = useForm<DefaultVolunteerRegistrationData>({
    resolver: zodResolver(createVolunteerRegistrationSchema(t)),
    mode: "onChange",
    defaultValues: defaultVolunteerRegistrationData,
  });
  const {
    control,
    clearErrors,
    handleSubmit,
    trigger,
    formState: { isSubmitting },
  } = formVolunteer;

  const onSubmit = async (value: DefaultVolunteerRegistrationData) => {
    if (!token) {
      showSubmitError(t("volunteerRegistration.errors.missingToken"));
      return;
    }
    setSubmitError(null);
    try {
      await registerMutation.mutateAsync(formToApiVolunteer(value));
    } catch (error) {
      showSubmitError(t("message.errorGeneric"));
      console.error(error);
    }
  };

  const postcode = useWatch({ control, name: "addressPostcode" });
  const plz = useCheckPLZ(postcode ?? "");

  const showSubmitError = useCallback((message: string) => {
    setSubmitError(message);
    requestAnimationFrame(() => {
      errorBannerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }, []);

  useEffect(() => {
    if (!token) showSubmitError(t("volunteerRegistration.errors.missingToken"));
  }, [token, t, showSubmitError]);

  const handleNext = async () => {
    if (await trigger(STEP_FIELDS[step])) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    clearErrors();
    setStep((s) => s - 1);
  };

  const isLastStep = step === TOTAL_COMPLETION_STEPS;
  const tokenMissing = !token;

  return (
    <Wrapper>
      <Card>
        <PageTitle>{t("volunteerRegistration.completion.title")}</PageTitle>
        <PageSubtitle>{t("volunteerRegistration.completion.subtitle")}</PageSubtitle>

        <ProgressBar currentStep={step} totalSteps={TOTAL_COMPLETION_STEPS} />

        {submitError && <ErrorBanner ref={errorBannerRef}>{submitError}</ErrorBanner>}

        <FormProvider {...formVolunteer}>
          <form
            onSubmit={(e) => {
              e.stopPropagation();
              if (!isLastStep || isSubmitting || registerMutation.isSuccess) {
                e.preventDefault();
                if (!isLastStep && !tokenMissing && !(step === 1 && plz.blocksSubmit)) handleNext();
                return;
              }
              if (plz.blocksSubmit) {
                e.preventDefault();
                setStep(1);
                return;
              }
              handleSubmit(onSubmit)(e);
            }}
          >
            {step === 1 && (
              <div>
                <StepTitle>{t("volunteerRegistration.steps.address.title")}</StepTitle>
                <StepDescription>{t("volunteerRegistration.steps.address.description")}</StepDescription>
                <AddressStep optionLists={optionLists} plzStatus={plz.status} />
              </div>
            )}

            {step === 2 && (
              <div>
                <StepTitle>{t("volunteerRegistration.steps.availabilityInfo.title")}</StepTitle>
                <StepDescription>{t("volunteerRegistration.steps.availabilityInfo.description")}</StepDescription>
                <AvailabilityStep optionLists={optionLists} />
              </div>
            )}

            {step === 3 && (
              <div>
                <StepTitle>{t("volunteerRegistration.steps.certificates.title")}</StepTitle>
                <StepDescription>{t("volunteerRegistration.steps.certificates.description")}</StepDescription>
                <CertificateStep optionLists={optionLists} />
              </div>
            )}

            <Actions>
              {step > 1 ? (
                <Button
                  text={t("volunteerRegistration.back")}
                  backgroundcolor="var(--color-white)"
                  textColor="var(--color-aubergine)"
                  border="1px solid var(--color-aubergine)"
                  onClick={handleBack}
                  disabled={isSubmitting}
                />
              ) : (
                <div />
              )}

              {isLastStep ? (
                <Button
                  key="submit"
                  type="submit"
                  text={t("volunteerRegistration.submit")}
                  backgroundcolor="var(--color-aubergine)"
                  textColor="var(--color-white)"
                  disabled={isSubmitting || registerMutation.isSuccess || tokenMissing}
                />
              ) : (
                <Button
                  key="next"
                  type="button"
                  text={t("volunteerRegistration.next")}
                  backgroundcolor="var(--color-aubergine)"
                  textColor="var(--color-white)"
                  onClick={handleNext}
                  disabled={tokenMissing || (step === 1 && plz.blocksSubmit)}
                />
              )}
            </Actions>
          </form>
        </FormProvider>
      </Card>
    </Wrapper>
  );
}
