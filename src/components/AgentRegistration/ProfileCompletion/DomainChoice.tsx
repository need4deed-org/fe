import { Button } from "@/components/core/button";
import { useTranslation } from "react-i18next";
import { StepDescription, StepTitle } from "../styled";
import { DomainOptions } from "../types";
import { DomainAgentAddress, DomainAgentRow, DomainAgentTitle, MatchActions, MatchBanner } from "./styled";

type Props = {
  options: DomainOptions;
  onJoin: (agentId: number) => void;
  onCreate: () => void;
  isSubmitting: boolean;
};

export function DomainChoice({ options, onJoin, onCreate, isSubmitting }: Props) {
  const { t } = useTranslation();
  const traeger = options.organizations.map((organization) => organization.title).join(", ");

  return (
    <div>
      <StepTitle>{t("agentRegistration.domain.title")}</StepTitle>
      <StepDescription>{t("agentRegistration.domain.description", { domain: options.domain })}</StepDescription>
      {traeger && (
        <MatchBanner $matched role="status">
          <span>{t("agentRegistration.domain.traeger", { name: traeger })}</span>
        </MatchBanner>
      )}
      {options.agents.map((agent) => (
        <DomainAgentRow key={agent.id}>
          <div>
            <DomainAgentTitle>{agent.title}</DomainAgentTitle>
            {agent.address && <DomainAgentAddress>{agent.address}</DomainAgentAddress>}
          </div>
          <Button text={t("agentRegistration.domain.join")} onClick={() => onJoin(agent.id)} disabled={isSubmitting} />
        </DomainAgentRow>
      ))}
      <MatchActions>
        <Button
          text={t("agentRegistration.domain.createNew")}
          onClick={onCreate}
          disabled={isSubmitting}
          backgroundcolor="var(--color-white)"
          textColor="var(--color-aubergine)"
          border="var(--border-width-medium) solid var(--color-aubergine)"
        />
      </MatchActions>
    </div>
  );
}
