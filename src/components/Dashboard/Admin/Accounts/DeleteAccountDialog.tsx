"use client";

import { ConfirmationDialog } from "@/components/core/common/ConfirmationDialog";
import { Paragraph } from "@/components/styled/text";
import { useAdminAccountAction } from "@/hooks/useAdminAccounts";
import { ApiUserGet } from "need4deed-sdk";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { useAdminActionError } from "./useAdminActionError";

const prefix = "dashboard.admin.accounts.delete";

type Props = {
  account: ApiUserGet;
  onClose: () => void;
};

export function DeleteAccountDialog({ account, onClose }: Props) {
  const { t } = useTranslation();
  const { runAction, isPending } = useAdminAccountAction();
  const { errorText, showError, clearError } = useAdminActionError();

  const handleDelete = () => {
    clearError();
    runAction(
      { userId: account.id, action: "delete" },
      {
        onSuccess: () => {
          toast.success(t(`${prefix}.deleted`, { email: account.email }));
          onClose();
        },
        onError: showError,
      },
    );
  };

  return (
    <ConfirmationDialog
      title={t(`${prefix}.title`)}
      message={
        account.fullName?.trim()
          ? t(`${prefix}.message`, { name: account.fullName, email: account.email })
          : t(`${prefix}.messageNoName`, { email: account.email })
      }
      confirmText={t(`${prefix}.confirm`)}
      onCancel={onClose}
      onConfirm={handleDelete}
      cancelDisabled={isPending}
      confirmDisabled={isPending}
    >
      <div aria-live="polite">
        {errorText && (
          <Paragraph margin={0} color="var(--color-red-600)">
            {errorText}
          </Paragraph>
        )}
      </div>
    </ConfirmationDialog>
  );
}
