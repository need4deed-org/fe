import { Button } from "@/components/core/buttons";
import { Modal } from "@/components/core/modal";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

type Props = {
  title: string;
  message: ReactNode;
  confirmText?: string;
  cancelText?: string;
  onCancel: () => void;
  onConfirm: () => void;
  compact?: boolean;
  cancelDisabled?: boolean;
  confirmDisabled?: boolean;
  children?: ReactNode;
};

const Title = styled.h3`
  font-weight: var(--font-weight-bold);
  font-size: var(--font-size-24);
  line-height: var(--line-height-32);
  letter-spacing: var(--letter-spacing-tight);
  color: var(--color-midnight);
  margin: 0;
`;

const Message = styled.p`
  font-weight: var(--font-weight-regular);
  font-size: var(--text-p-font-size);
  line-height: var(--text-p-line-height);
  letter-spacing: var(--letter-spacing-tight);
  color: var(--color-midnight);
  margin: 0;
`;

const ButtonGroup = styled.div<{ $compact: boolean }>`
  ${(props) => props.$compact && "--button-text-line-height: var(--line-height-20);"}
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--spacing-16);
  margin-top: var(--spacing-24);

  > button {
    max-width: 100%;
  }

  @media (max-width: 767px) {
    flex-direction: column;

    > button {
      width: 100%;
    }
  }
`;

export function ConfirmationDialog({
  title,
  message,
  confirmText,
  cancelText,
  onCancel,
  onConfirm,
  compact = false,
  cancelDisabled = false,
  confirmDisabled = false,
  children,
}: Props) {
  const { t } = useTranslation();

  return (
    <Modal isOpen onClose={cancelDisabled ? () => undefined : onCancel} closeOnOutsideClick={!children}>
      <div
        data-testid="confirmation-dialog"
        style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-24)" }}
      >
        <Title>{title}</Title>
        <Message>{message}</Message>
        {children}
        <ButtonGroup $compact={compact}>
          <Button
            inline
            label={cancelText || t("dashboard.communicationSection.cancel", "Cancel")}
            onClick={onCancel}
            disabled={cancelDisabled}
          />
          <Button
            inline
            label={confirmText || t("dashboard.communicationSection.delete", "Delete")}
            onClick={onConfirm}
            disabled={confirmDisabled}
          />
        </ButtonGroup>
      </div>
    </Modal>
  );
}
