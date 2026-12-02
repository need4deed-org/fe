import { Button } from "@/components/core/button";
import { ApiOrganizationGetList } from "need4deed-sdk";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Actions, FieldLabel, FieldWrapper, StepDescription, StepTitle, StyledSelect } from "../styled";
import { DomainOptions } from "../types";

const NEW_AGENT = "new";

type Props = {
  options: DomainOptions;
  chosenTraegerTitle?: string;
  organizations: ApiOrganizationGetList[];
  onJoin: (agentId: number) => void;
  onCreate: (traegerTitle: string) => void;
  isSubmitting: boolean;
};

export function DomainChoice({ options, chosenTraegerTitle, organizations, onJoin, onCreate, isSubmitting }: Props) {
  const { t } = useTranslation();
  const domainTraegerIds = useMemo(() => new Set(options.organizations.map((o) => o.id)), [options.organizations]);
  const traegerOptions = useMemo(
    () => [
      ...options.organizations,
      ...organizations
        .filter((o) => !domainTraegerIds.has(Number(o.id)))
        .map((o) => ({ id: Number(o.id), title: o.title })),
    ],
    [options.organizations, organizations, domainTraegerIds],
  );
  const [traegerId, setTraegerId] = useState(() => {
    const chosen = traegerOptions.find((o) => o.title === chosenTraegerTitle);
    if (chosen) return String(chosen.id);
    return options.organizations.length === 1 ? String(options.organizations[0].id) : "";
  });
  const [agentChoice, setAgentChoice] = useState("");

  const agents = options.agents;
  const traegerTitle = traegerOptions.find((o) => String(o.id) === traegerId)?.title ?? "";
  const isNew = agentChoice === NEW_AGENT;

  const handleContinue = () => {
    if (isNew) onCreate(traegerTitle);
    else if (agentChoice) onJoin(Number(agentChoice));
  };

  return (
    <div>
      <StepTitle>{t("agentRegistration.domain.title")}</StepTitle>
      <StepDescription>{t("agentRegistration.domain.description", { domain: options.domain })}</StepDescription>

      <FieldWrapper>
        <FieldLabel htmlFor="domain-traeger">{t("agentRegistration.domain.traegerLabel")}</FieldLabel>
        <StyledSelect
          $hasError={false}
          id="domain-traeger"
          value={traegerId}
          onChange={(e) => setTraegerId(e.target.value)}
        >
          <option value="">{t("agentRegistration.domain.noTraeger")}</option>
          {traegerOptions.map((o) => (
            <option key={o.id} value={String(o.id)}>
              {o.title}
            </option>
          ))}
        </StyledSelect>
      </FieldWrapper>

      <FieldWrapper>
        <FieldLabel htmlFor="domain-agent">{t("agentRegistration.domain.agentLabel")}</FieldLabel>
        <StyledSelect
          $hasError={false}
          id="domain-agent"
          value={agentChoice}
          onChange={(e) => setAgentChoice(e.target.value)}
        >
          <option value="" disabled>
            {t("agentRegistration.domain.selectAgent")}
          </option>
          {agents.map((agent) => (
            <option key={agent.id} value={String(agent.id)}>
              {agent.address ? `${agent.title} (${agent.address})` : agent.title}
            </option>
          ))}
          <option value={NEW_AGENT}>{t("agentRegistration.domain.notListed")}</option>
        </StyledSelect>
      </FieldWrapper>

      <Actions>
        <div />
        <Button
          text={isNew ? t("agentRegistration.next") : t("agentRegistration.domain.finish")}
          backgroundcolor="var(--color-aubergine)"
          textColor="var(--color-white)"
          onClick={handleContinue}
          disabled={!agentChoice || isSubmitting}
        />
      </Actions>
    </div>
  );
}
