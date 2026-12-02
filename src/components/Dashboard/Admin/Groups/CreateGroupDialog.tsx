"use client";

import { ErrorMessage, FormInput } from "@/components/core/common";
import { ConfirmationDialog } from "@/components/core/common/ConfirmationDialog";
import { AgentPicker } from "@/components/Dashboard/Admin/NgoVolunteers/AgentPicker";
import { Paragraph } from "@/components/styled/text";
import { useCreateGroup } from "@/hooks/useAdminGroups";
import { AgentOption } from "@/hooks/useAgentSearch";
import { useGetOrganization } from "@/hooks/useGetOrganization";
import { ApiGroupGet } from "need4deed-sdk";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  buildCreateGroupPayload,
  getCreateGroupErrorKey,
  getUsedScopeIds,
  GROUP_TITLE_MAX_LENGTH,
  GroupScope,
  sortOrganizations,
} from "./helpers";
import { DialogFields, FieldGroup, FieldHeading, FieldLabel, FullWidthSelect } from "./styles";

type Props = {
  existingGroups: ApiGroupGet[];
  onClose: () => void;
};

export function CreateGroupDialog({ existingGroups, onClose }: Props) {
  const { t, i18n } = useTranslation();
  const [scope, setScope] = useState<GroupScope>("organization");
  const [organizationId, setOrganizationId] = useState<number>();
  const [selectedAgent, setSelectedAgent] = useState<AgentOption>();
  const [title, setTitle] = useState("");
  const [titleEdited, setTitleEdited] = useState(false);
  const [errorKey, setErrorKey] = useState<string>();

  const {
    data: organizations = [],
    isLoading: isOrganizationsLoading,
    isError: isOrganizationsError,
  } = useGetOrganization();
  const sortedOrganizations = useMemo(
    () => sortOrganizations(organizations, i18n.language),
    [organizations, i18n.language],
  );
  const { organizationIds: usedOrganizationIds, agentIds: usedAgentIds } = useMemo(
    () => getUsedScopeIds(existingGroups),
    [existingGroups],
  );

  const { createGroup, isCreating } = useCreateGroup((error) => {
    const mappedKey = getCreateGroupErrorKey(error);
    if (!mappedKey) return false;
    setErrorKey(mappedKey);
    return true;
  });

  const handleScopeChange = (nextScope: GroupScope) => {
    setScope(nextScope);
    setOrganizationId(undefined);
    setSelectedAgent(undefined);
    setErrorKey(undefined);
    if (!titleEdited) setTitle("");
  };

  const handleOrganizationChange = (value: string) => {
    const nextId = value ? Number(value) : undefined;
    setOrganizationId(nextId);
    setErrorKey(undefined);
    if (!titleEdited || !title.trim()) {
      const picked = sortedOrganizations.find((org) => org.id === nextId);
      setTitle(picked?.title ?? "");
    }
  };

  const handleAgentSelect = (agent?: AgentOption) => {
    setSelectedAgent(agent);
    setErrorKey(undefined);
    if (!titleEdited || !title.trim()) {
      setTitle(agent?.title ?? "");
    }
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    setTitleEdited(value.trim().length > 0);
    setErrorKey(undefined);
  };

  const isSelectedAgentGrouped = selectedAgent !== undefined && usedAgentIds.has(selectedAgent.id);
  const isSelectedOrgGrouped = organizationId !== undefined && usedOrganizationIds.has(organizationId);
  const isTitleTooLong = title.trim().length > GROUP_TITLE_MAX_LENGTH;
  const targetId = scope === "organization" ? organizationId : selectedAgent?.id;
  const payload =
    isSelectedAgentGrouped || isSelectedOrgGrouped ? null : buildCreateGroupPayload(scope, targetId, title);

  const handleCreate = () => {
    if (!payload) return;
    setErrorKey(undefined);
    createGroup(payload, { onSuccess: onClose });
  };

  const scopeErrorMessage = isSelectedAgentGrouped
    ? t("dashboard.admin.groups.errors.agentHasGroup")
    : isSelectedOrgGrouped
      ? t("dashboard.admin.groups.errors.organizationHasGroup")
      : errorKey
        ? t(errorKey)
        : undefined;

  return (
    <ConfirmationDialog
      title={t("dashboard.admin.groups.createTitle")}
      message={t("dashboard.admin.groups.createMessage")}
      confirmText={t("dashboard.admin.groups.createConfirm")}
      onCancel={onClose}
      onConfirm={handleCreate}
      cancelDisabled={isCreating}
      confirmDisabled={isCreating || !payload}
    >
      <DialogFields>
        <FieldGroup>
          <FieldLabel>
            {t("dashboard.admin.groups.scope")}
            <FullWidthSelect
              value={scope}
              disabled={isCreating}
              onChange={(event) => handleScopeChange(event.target.value as GroupScope)}
            >
              <option value="organization">{t("dashboard.admin.groups.scopeOrganization")}</option>
              <option value="agent">{t("dashboard.admin.groups.scopeAgent")}</option>
            </FullWidthSelect>
          </FieldLabel>
          <Paragraph color="var(--color-grey-500)">
            {t(
              scope === "organization"
                ? "dashboard.admin.groups.scopeOrganizationHint"
                : "dashboard.admin.groups.scopeAgentHint",
            )}
          </Paragraph>
        </FieldGroup>

        {scope === "organization" ? (
          <FieldGroup>
            <FieldLabel>
              {t("dashboard.admin.groups.organization")}
              <FullWidthSelect
                value={organizationId ? String(organizationId) : ""}
                disabled={isCreating || isOrganizationsLoading || isOrganizationsError}
                onChange={(event) => handleOrganizationChange(event.target.value)}
              >
                <option value="" disabled>
                  {t(
                    isOrganizationsLoading
                      ? "dashboard.admin.groups.loadingOrganizations"
                      : "dashboard.admin.groups.chooseOrganization",
                  )}
                </option>
                {sortedOrganizations.map((org) => {
                  const isUsed = usedOrganizationIds.has(org.id);
                  return (
                    <option key={org.id} value={String(org.id)} disabled={isUsed}>
                      {isUsed ? t("dashboard.admin.groups.alreadyGrouped", { title: org.title }) : org.title}
                    </option>
                  );
                })}
              </FullWidthSelect>
            </FieldLabel>
            {isOrganizationsError && <ErrorMessage message={t("dashboard.admin.groups.organizationsLoadError")} />}
          </FieldGroup>
        ) : (
          <FieldGroup>
            <FieldHeading>{t("dashboard.admin.groups.agent")}</FieldHeading>
            <AgentPicker selected={selectedAgent} onSelect={handleAgentSelect} />
          </FieldGroup>
        )}

        <FieldLabel>
          {t("dashboard.admin.groups.title")}
          <FormInput
            name="title"
            autoComplete="off"
            placeHolder={t("dashboard.admin.groups.titlePlaceholder")}
            value={title}
            onInputChange={handleTitleChange}
            errors={
              isTitleTooLong
                ? [t("dashboard.admin.groups.errors.titleTooLong", { max: GROUP_TITLE_MAX_LENGTH })]
                : undefined
            }
          />
        </FieldLabel>

        {scopeErrorMessage && <ErrorMessage message={scopeErrorMessage} />}
      </DialogFields>
    </ConfirmationDialog>
  );
}
