"use client";

import { Button } from "@/components/core/button";
import { ConfirmationDialog } from "@/components/core/common/ConfirmationDialog";
import {
  ActionCell,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  WrappedText,
} from "@/components/core/common/Table";
import { ActionButtonWithTooltip } from "@/components/Dashboard/common/ActionButtonWithTooltip";
import { DashboardListLoading } from "@/components/Dashboard/common/DashboardListLoading";
import { Paragraph } from "@/components/styled/text";
import { DashboardRoutes } from "@/config/constants";
import { useAdminGroups, useRemoveGroup } from "@/hooks/useAdminGroups";
import { useAuth } from "@/hooks/useAuth";
import { PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";
import { ApiGroupGet } from "need4deed-sdk";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { CreateGroupDialog } from "./CreateGroupDialog";
import { getGroupScope, TableCellWidth } from "./helpers";
import { RenameGroupDialog } from "./RenameGroupDialog";
import { GroupContainer, GroupsTable, ScopeInfo, ScopeKind, ScrollableTableContainer, TopRow } from "./styles";

export function GroupsHome() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { isAdmin, isUserLoaded } = useAuth();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [groupToRename, setGroupToRename] = useState<ApiGroupGet | null>(null);
  const [groupToRemove, setGroupToRemove] = useState<ApiGroupGet | null>(null);
  const { groups, isLoading, isError } = useAdminGroups(isAdmin);
  const { removeGroup, isRemoving } = useRemoveGroup();

  useEffect(() => {
    if (isUserLoaded && !isAdmin) {
      router.replace(`/${i18n.language}${DashboardRoutes.Admin}`);
    }
  }, [isUserLoaded, isAdmin, router, i18n.language]);

  if (!isUserLoaded) return <DashboardListLoading />;
  if (!isAdmin) return null;

  const handleConfirmRemove = () => {
    if (!groupToRemove) return;
    removeGroup(groupToRemove.id, { onSettled: () => setGroupToRemove(null) });
  };

  return (
    <GroupContainer>
      <TopRow>
        <Paragraph>{t("dashboard.admin.groups.helper")}</Paragraph>
        <Button
          text={t("dashboard.admin.groups.create")}
          width="auto"
          onClick={() => setIsCreateOpen(true)}
          disabled={isLoading || isError}
        />
      </TopRow>

      {isLoading ? (
        <DashboardListLoading />
      ) : isError ? (
        <Paragraph color="var(--color-grey-500)">{t("dashboard.admin.groups.loadError")}</Paragraph>
      ) : groups.length === 0 ? (
        <Paragraph color="var(--color-grey-500)">{t("dashboard.admin.groups.empty")}</Paragraph>
      ) : (
        <ScrollableTableContainer>
          <GroupsTable>
            <TableHeader>
              <TableHeaderCell>{t("dashboard.admin.groups.columns.title")}</TableHeaderCell>
              <TableHeaderCell>{t("dashboard.admin.groups.columns.scope")}</TableHeaderCell>
              <TableHeaderCell $width={TableCellWidth.Volunteers} $align="flex-end" $noWrap>
                {t("dashboard.admin.groups.columns.volunteers")}
              </TableHeaderCell>
              <TableHeaderCell $width={TableCellWidth.Opportunities} $align="flex-end" $noWrap>
                {t("dashboard.admin.groups.columns.opportunities")}
              </TableHeaderCell>
              <TableHeaderCell $width={TableCellWidth.Accounts} $align="flex-end" $noWrap>
                {t("dashboard.admin.groups.columns.accounts")}
              </TableHeaderCell>
              <TableHeaderCell $width={TableCellWidth.Action} />
            </TableHeader>
            <TableBody>
              {groups.map((group, index) => {
                const scope = getGroupScope(group);
                return (
                  <TableRow key={group.id} $isLast={index === groups.length - 1}>
                    <TableCell>
                      <WrappedText>{group.title}</WrappedText>
                    </TableCell>
                    <TableCell>
                      <ScopeInfo>
                        <ScopeKind>
                          {t(
                            scope.kind === "organization"
                              ? "dashboard.admin.groups.scopeOrganization"
                              : "dashboard.admin.groups.scopeAgent",
                          )}
                        </ScopeKind>
                        <WrappedText>{scope.targetTitle}</WrappedText>
                      </ScopeInfo>
                    </TableCell>
                    <TableCell $width={TableCellWidth.Volunteers} $align="flex-end">
                      {group.counts.volunteers}
                    </TableCell>
                    <TableCell $width={TableCellWidth.Opportunities} $align="flex-end">
                      {group.counts.opportunities}
                    </TableCell>
                    <TableCell $width={TableCellWidth.Accounts} $align="flex-end">
                      {group.counts.accounts}
                    </TableCell>
                    <ActionCell $width={TableCellWidth.Action}>
                      <ActionButtonWithTooltip
                        tooltipText={t("dashboard.admin.groups.rename")}
                        ariaLabel={t("dashboard.admin.groups.renameAria", { title: group.title })}
                        onClick={() => setGroupToRename(group)}
                      >
                        <PencilSimpleIcon size={20} />
                      </ActionButtonWithTooltip>
                      <ActionButtonWithTooltip
                        tooltipText={t("dashboard.admin.groups.remove")}
                        ariaLabel={t("dashboard.admin.groups.removeAria", { title: group.title })}
                        onClick={() => setGroupToRemove(group)}
                      >
                        <TrashIcon size={20} />
                      </ActionButtonWithTooltip>
                    </ActionCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </GroupsTable>
        </ScrollableTableContainer>
      )}

      {isCreateOpen && <CreateGroupDialog existingGroups={groups} onClose={() => setIsCreateOpen(false)} />}

      {groupToRename && <RenameGroupDialog group={groupToRename} onClose={() => setGroupToRename(null)} />}

      {groupToRemove && (
        <ConfirmationDialog
          title={t("dashboard.admin.groups.removeTitle", { title: groupToRemove.title })}
          message={t("dashboard.admin.groups.removeMessage")}
          confirmText={t("dashboard.admin.groups.remove")}
          onCancel={() => setGroupToRemove(null)}
          onConfirm={handleConfirmRemove}
          cancelDisabled={isRemoving}
          confirmDisabled={isRemoving}
        />
      )}
    </GroupContainer>
  );
}

export default GroupsHome;
