import { Button } from "@/components/core/button";
import { TextArea } from "@/components/core/common";
import { Modal } from "@/components/core/modal";
import { EditableField } from "@/components/EditableField/EditableField";
import { Paragraph } from "@/components/styled/text";
import { X } from "@phosphor-icons/react";
import { ApiVolunteerEmailPost } from "need4deed-sdk";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { DialogButtonGroup, DialogForm } from "../shared/styles";
import { CloseButton, DialogHeader, DialogTitle } from "./styles";

const SUBJECT_MAX_LENGTH = 300;
const TEXT_MAX_LENGTH = 20000;

type Props = {
  onClose: () => void;
  onSend: (email: ApiVolunteerEmailPost) => void;
  isSending: boolean;
};

export function EmailDialog({ onClose, onSend, isSending }: Props) {
  const { t } = useTranslation();
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  const canSend = Boolean(subject.trim() && text.trim()) && !isSending;

  return (
    <Modal isOpen onClose={onClose}>
      <DialogHeader>
        <DialogTitle>{t("dashboard.communicationSection.email.write")}</DialogTitle>
        <CloseButton onClick={onClose} aria-label={t("dashboard.communicationSection.cancel")}>
          <X size={24} weight="bold" />
        </CloseButton>
      </DialogHeader>
      <DialogForm
        onSubmit={(event) => {
          event.preventDefault();
          if (canSend) onSend({ subject: subject.trim(), text });
        }}
      >
        <Paragraph>{t("dashboard.communicationSection.email.sentFrom")}</Paragraph>
        <EditableField
          mode="edit"
          type="text"
          label={t("dashboard.communicationSection.email.subject")}
          value={subject}
          setValue={(value) => setSubject(String(value))}
          maxLength={SUBJECT_MAX_LENGTH}
        />
        <TextArea
          label={t("dashboard.communicationSection.email.text")}
          value={text}
          onChange={setText}
          maxLength={TEXT_MAX_LENGTH}
          rows={10}
        />
        <DialogButtonGroup>
          <Button
            text={t("dashboard.communicationSection.cancel")}
            onClick={(event) => {
              event.preventDefault();
              onClose();
            }}
            backgroundcolor="transparent"
            textColor="var(--color-aubergine)"
            border="var(--border-width-medium) solid var(--color-aubergine)"
          />
          <Button
            type="submit"
            text={t("dashboard.communicationSection.email.send")}
            backgroundcolor="var(--color-aubergine)"
            textColor="var(--color-white)"
            disabled={!canSend}
          />
        </DialogButtonGroup>
      </DialogForm>
    </Modal>
  );
}
