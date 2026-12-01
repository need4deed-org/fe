"use client";

import { Paragraph } from "@/components/styled/text";
import { AgentOption } from "@/hooks/useAgentSearch";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AgentPicker } from "./AgentPicker";
import { OwnerAssign } from "./OwnerAssign";
import { RegistrationLink } from "./RegistrationLink";
import { VolunteerImport } from "./VolunteerImport";
import { Container, Section } from "./styles";

export function NgoVolunteers() {
  const { t } = useTranslation();
  const [agent, setAgent] = useState<AgentOption>();

  return (
    <Container>
      <Paragraph>{t("dashboard.admin.ngoVolunteers.helper")}</Paragraph>
      <Section>
        <AgentPicker selected={agent} onSelect={setAgent} />
      </Section>
      {agent && <RegistrationLink key={`link-${agent.id}`} agentId={agent.id} />}
      {agent && <VolunteerImport key={`import-${agent.id}`} agentId={agent.id} />}
      {agent && <OwnerAssign key={`owner-${agent.id}`} agentId={agent.id} agentTitle={agent.title} />}
    </Container>
  );
}

export default NgoVolunteers;
