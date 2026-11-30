"use client";

import { Button } from "@/components/core/button";
import { FormInput } from "@/components/core/common";
import { Heading4, Paragraph } from "@/components/styled/text";
import { useAssignVolunteerOwner } from "@/hooks/useAssignVolunteerOwner";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { InputWrapper, Section } from "./styles";

const i18nPrefix = "dashboard.admin.ngoVolunteers.owner";

export function OwnerAssign({ agentId, agentTitle }: { agentId: number; agentTitle: string }) {
  const { t } = useTranslation();
  const [volunteerIdInput, setVolunteerIdInput] = useState("");
  const { mutate: assignOwner, isPending } = useAssignVolunteerOwner();
  const volunteerId = Number(volunteerIdInput.trim());
  const isValidId = Number.isInteger(volunteerId) && volunteerId > 0;

  const assign = (ownerAgentId: number | null) =>
    assignOwner({ volunteerId, ownerAgentId }, { onSuccess: () => setVolunteerIdInput("") });

  return (
    <Section>
      <Heading4 margin={0}>{t(`${i18nPrefix}.title`)}</Heading4>
      <Paragraph>{t(`${i18nPrefix}.helper`)}</Paragraph>
      <InputWrapper>
        <FormInput
          placeHolder={t(`${i18nPrefix}.volunteerId`)}
          value={volunteerIdInput}
          onInputChange={setVolunteerIdInput}
        />
      </InputWrapper>
      <Actions>
        <Button
          text={t(`${i18nPrefix}.assign`, { title: agentTitle })}
          width="auto"
          disabled={!isValidId || isPending}
          onClick={() => assign(agentId)}
        />
        <Button
          text={t(`${i18nPrefix}.clear`)}
          width="auto"
          disabled={!isValidId || isPending}
          onClick={() => assign(null)}
        />
      </Actions>
    </Section>
  );
}

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-12);
`;
