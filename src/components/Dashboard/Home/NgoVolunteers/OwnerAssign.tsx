"use client";
import { Button } from "@/components/core/buttons";
import { FormInput } from "@/components/core/common";
import { ConfirmationDialog } from "@/components/core/common/ConfirmationDialog";
import { Heading4, Paragraph } from "@/components/styled/text";
import { useAssignVolunteerOwner } from "@/hooks/useAssignVolunteerOwner";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import styled from "styled-components";
import { InputWrapper, Section } from "./styles";

const i18nPrefix = "dashboard.admin.ngoVolunteers.owner";

export function OwnerAssign({ agentId, agentTitle }: { agentId: number; agentTitle: string }) {
  const { t } = useTranslation();
  const [volunteerIdInput, setVolunteerIdInput] = useState("");
  const { mutate: assignOwner, isPending } = useAssignVolunteerOwner();
  const [pendingOwner, setPendingOwner] = useState<number | null | undefined>(undefined);
  const trimmedId = volunteerIdInput.trim();
  const volunteerId = Number(trimmedId);
  const isValidId = /^\d+$/.test(trimmedId) && volunteerId > 0;

  const confirmAssign = () => {
    if (pendingOwner === undefined) return;
    assignOwner(
      { volunteerId, ownerAgentId: pendingOwner },
      {
        onSuccess: () => {
          toast.success(t(`${i18nPrefix}.saved`));
          setVolunteerIdInput("");
        },
      },
    );
    setPendingOwner(undefined);
  };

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
          inline
          color="blue"
          label={t(`${i18nPrefix}.assign`, { title: agentTitle })}
          disabled={!isValidId || isPending}
          onClick={() => setPendingOwner(agentId)}
        />
        <Button
          inline
          color="blue"
          label={t(`${i18nPrefix}.clear`)}
          disabled={!isValidId || isPending}
          onClick={() => setPendingOwner(null)}
        />
      </Actions>
      {pendingOwner !== undefined && (
        <ConfirmationDialog
          title={t(pendingOwner === null ? `${i18nPrefix}.confirmClearTitle` : `${i18nPrefix}.confirmAssignTitle`, {
            id: volunteerId,
            title: agentTitle,
          })}
          message={t(`${i18nPrefix}.confirmMessage`)}
          confirmText={t(`${i18nPrefix}.confirm`)}
          cancelText={t(`${i18nPrefix}.cancel`)}
          onCancel={() => setPendingOwner(undefined)}
          onConfirm={confirmAssign}
        />
      )}
    </Section>
  );
}

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-12);
`;
