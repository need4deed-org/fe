"use client";

import { FormInput } from "@/components/core/common";
import { ConfirmationDialog } from "@/components/core/common/ConfirmationDialog";
import { useRenameGroup } from "@/hooks/useAdminGroups";
import { ApiGroupGet } from "need4deed-sdk";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { getGroupScope, GROUP_TITLE_MAX_LENGTH, isValidGroupTitle } from "./helpers";
import { DialogFields, FieldLabel } from "./styles";

type Props = {
  group: ApiGroupGet;
  onClose: () => void;
};

export function RenameGroupDialog({ group, onClose }: Props) {
  const { t } = useTranslation();
  const { renameGroup, isRenaming } = useRenameGroup();
  const [title, setTitle] = useState(group.title);

  const scope = getGroupScope(group);
  const scopeLabel = t(
    scope.kind === "organization" ? "dashboard.admin.groups.scopeOrganization" : "dashboard.admin.groups.scopeAgent",
  );
  const trimmed = title.trim();
  const isTitleTooLong = trimmed.length > GROUP_TITLE_MAX_LENGTH;
  const isValid = isValidGroupTitle(title);
  const hasChanges = trimmed !== group.title;

  const handleSave = () => {
    if (!isValid || !hasChanges) return;
    renameGroup({ id: group.id, body: { title: trimmed } }, { onSuccess: onClose });
  };

  return (
    <ConfirmationDialog
      title={t("dashboard.admin.groups.renameTitle")}
      message={`${scopeLabel}: ${scope.targetTitle}`}
      confirmText={t("dashboard.admin.groups.save")}
      onCancel={onClose}
      onConfirm={handleSave}
      cancelDisabled={isRenaming}
      confirmDisabled={isRenaming || !isValid || !hasChanges}
    >
      <DialogFields>
        <FieldLabel>
          {t("dashboard.admin.groups.title")}
          <FormInput
            name="title"
            autoComplete="off"
            placeHolder={t("dashboard.admin.groups.titlePlaceholder")}
            value={title}
            onInputChange={setTitle}
            errors={
              isTitleTooLong
                ? [t("dashboard.admin.groups.errors.titleTooLong", { max: GROUP_TITLE_MAX_LENGTH })]
                : undefined
            }
          />
        </FieldLabel>
      </DialogFields>
    </ConfirmationDialog>
  );
}
