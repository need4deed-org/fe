import { Button } from "@/components/core/button";
import { ConfirmationDialog } from "@/components/core/common/ConfirmationDialog";
import { apiPathUser } from "@/config/constants";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useLogout } from "@/hooks/useLogout";
import { mutateData, useMutationQuery } from "@/hooks/useMutationQuery";
import { UserRole } from "need4deed-sdk";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AccountActions } from "./styles";

export function DeleteOwnAccount() {
  const { t } = useTranslation();
  const user = useCurrentUser();
  const [isOpen, setIsOpen] = useState(false);
  const logout = useLogout("home");
  const deletion = useMutationQuery<number, unknown>({
    mutationFn: (id) => mutateData(`${apiPathUser}/${id}`, "delete", undefined),
    noToast: true,
    onSuccessCallback: () => logout.mutate(),
  });

  if (!user?.id || (user.role !== UserRole.AGENT && user.role !== UserRole.VOLUNTEER)) return null;

  const pending = deletion.isPending || logout.isPending;
  const accountDeleted = deletion.isSuccess;
  const close = () => {
    deletion.reset();
    setIsOpen(false);
  };
  const confirm = () => {
    if (pending) return;
    if (accountDeleted) {
      logout.mutate();
      return;
    }
    deletion.mutate(user.id);
  };

  return (
    <AccountActions>
      <Button
        text={t("dashboard.profile.deleteAccount.action")}
        onClick={() => setIsOpen(true)}
        backgroundcolor="transparent"
        textColor="var(--color-aubergine)"
        border="var(--border-width-medium) solid var(--color-aubergine)"
      />
      {isOpen && (
        <ConfirmationDialog
          title={t(
            accountDeleted ? "dashboard.profile.deleteAccount.deletedTitle" : "dashboard.profile.deleteAccount.title",
          )}
          message={t(
            accountDeleted ? "dashboard.profile.deleteAccount.signingOut" : "dashboard.profile.deleteAccount.message",
          )}
          confirmText={t(
            accountDeleted ? "dashboard.profile.deleteAccount.retrySignOut" : "dashboard.profile.deleteAccount.action",
          )}
          cancelText={t("dashboard.profile.deleteAccount.cancel")}
          onCancel={close}
          onConfirm={confirm}
          cancelDisabled={pending || accountDeleted}
          confirmDisabled={pending}
        >
          {deletion.isPending && <p role="status">{t("dashboard.profile.deleteAccount.pending")}</p>}
          {deletion.isError && <p role="alert">{t("dashboard.profile.deleteAccount.error")}</p>}
          {logout.isError && <p role="alert">{t("dashboard.profile.deleteAccount.signOutError")}</p>}
        </ConfirmationDialog>
      )}
    </AccountActions>
  );
}
