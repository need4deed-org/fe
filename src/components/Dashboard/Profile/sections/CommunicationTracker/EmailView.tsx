import { Modal } from "@/components/core/modal";
import { Paragraph } from "@/components/styled/text";
import { apiPathCommunicationEmail } from "@/config/constants";
import { useGetQuery } from "@/hooks/useGetQuery";
import { X } from "@phosphor-icons/react";
import { ApiCommunicationEmailGet } from "need4deed-sdk";
import { useTranslation } from "react-i18next";
import { CloseButton, DialogHeader, DialogTitle, EmailText, FormField, Label } from "./styles";
import { formatDate } from "./utils/translations";

type Props = {
  communicationId: number;
  onClose: () => void;
};

export function EmailView({ communicationId, onClose }: Props) {
  const { t } = useTranslation();
  const { data: email } = useGetQuery<ApiCommunicationEmailGet>({
    queryKey: ["communication", String(communicationId), "email"],
    apiPath: apiPathCommunicationEmail(communicationId),
  });

  const fields: [string, string][] = email
    ? [
        ["from", email.from],
        ["to", email.to.join(", ")],
        ...(email.cc.length ? ([["cc", email.cc.join(", ")]] as [string, string][]) : []),
        ["date", formatDate(email.date)],
      ]
    : [];

  return (
    <Modal isOpen onClose={onClose}>
      <DialogHeader>
        <DialogTitle>{email?.subject || t("dashboard.communicationSection.email.noSubject")}</DialogTitle>
        <CloseButton onClick={onClose} aria-label={t("dashboard.communicationSection.cancel")}>
          <X size={24} weight="bold" />
        </CloseButton>
      </DialogHeader>
      {fields.map(([key, value]) => (
        <FormField key={key}>
          <Label as="span">{t(`dashboard.communicationSection.email.${key}`)}</Label>
          <Paragraph>{value}</Paragraph>
        </FormField>
      ))}
      {email && <EmailText>{email.text}</EmailText>}
    </Modal>
  );
}
