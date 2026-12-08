"use client";

import { Search } from "@/components/core/common";
import { Select } from "@/components/core/common/select";
import {
  ActionCell,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from "@/components/core/common/Table";
import { ActionButtonWithTooltip } from "@/components/Dashboard/common/ActionButtonWithTooltip";
import { DashboardListLoading } from "@/components/Dashboard/common/DashboardListLoading";
import { Paragraph } from "@/components/styled/text";
import { useAdminAccounts } from "@/hooks/useAdminAccounts";
import { useAuth } from "@/hooks/useAuth";
import { GearSixIcon, PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";
import { ApiUserGet, UserRole } from "need4deed-sdk";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { EditNameDialog } from "./EditNameDialog";
import { ManageAccountDialog } from "./ManageAccountDialog";
import { DeleteAccountDialog } from "./DeleteAccountDialog";
import { useCurrentUserQuery } from "@/hooks/useCurrentUser";
import { accountStatus } from "@/utils/admin-account";

const ROLE_OPTIONS = [
  { role: UserRole.COORDINATOR, labelKey: "dashboard.discussions.roles.coordinator" },
  { role: UserRole.AGENT, labelKey: "dashboard.discussions.roles.agent" },
  { role: UserRole.ADMIN, labelKey: "dashboard.discussions.roles.admin" },
];

export function Accounts() {
  const { t } = useTranslation();
  const { isAdmin } = useAuth();
  const [role, setRole] = useState(UserRole.COORDINATOR);
  const [search, setSearch] = useState("");
  const [accountToEdit, setAccountToEdit] = useState<{ personId: number; email: string } | null>(null);
  const [accountToManage, setAccountToManage] = useState<ApiUserGet | null>(null);
  const { data: currentUser } = useCurrentUserQuery(true);
  const closeManage = useCallback(() => setAccountToManage(null), []);
  const [accountToDelete, setAccountToDelete] = useState<ApiUserGet | null>(null);
  const closeDelete = useCallback(() => setAccountToDelete(null), []);
  const { accounts, isLoading, isError, isStale, isTruncated } = useAdminAccounts(role, search.trim());

  return (
    <Container>
      <Paragraph>{t("dashboard.admin.accounts.helper")}</Paragraph>

      <Filters>
        <Select
          aria-label={t("dashboard.admin.accounts.role")}
          value={role}
          onChange={(event) => setRole(event.target.value as UserRole)}
        >
          {ROLE_OPTIONS.map(({ role: value, labelKey }) => (
            <option key={value} value={value}>
              {t(labelKey)}
            </option>
          ))}
        </Select>
        <Search placeHolder={t("dashboard.admin.accounts.search")} value={search} onInputChange={setSearch} />
      </Filters>

      {isLoading ? (
        <DashboardListLoading />
      ) : isError ? (
        <Paragraph color="var(--color-grey-500)">{t("dashboard.admin.accounts.loadError")}</Paragraph>
      ) : accounts.length === 0 ? (
        <Paragraph color="var(--color-grey-500)">{t("dashboard.admin.accounts.empty")}</Paragraph>
      ) : (
        <TableContainer aria-busy={isStale} style={isStale ? { opacity: 0.5 } : undefined}>
          <Table>
            <TableHeader>
              <TableHeaderCell>{t("dashboard.admin.accounts.name")}</TableHeaderCell>
              <TableHeaderCell>{t("dashboard.admin.accounts.email")}</TableHeaderCell>
              <TableHeaderCell>{t("dashboard.admin.accounts.status")}</TableHeaderCell>
              <TableHeaderCell $width="160px" />
            </TableHeader>
            <TableBody>
              {accounts.map((account, index) => (
                <TableRow key={account.id} $isLast={index === accounts.length - 1}>
                  <TableCell>{account.fullName}</TableCell>
                  <TableCell>{account.email}</TableCell>
                  <TableCell>{t(`dashboard.admin.accounts.${accountStatus(account)}`)}</TableCell>
                  <ActionCell $width="160px">
                    {isAdmin && !isStale && currentUser && account.id !== currentUser.id && (
                      <ActionButtonWithTooltip
                        tooltipText={t("dashboard.admin.accounts.manage.open")}
                        ariaLabel={t("dashboard.admin.accounts.manage.openAria", { email: account.email })}
                        onClick={() => setAccountToManage(account)}
                      >
                        <GearSixIcon size={20} />
                      </ActionButtonWithTooltip>
                    )}
                    {isAdmin && !isStale && account.personId != null && (
                      <ActionButtonWithTooltip
                        tooltipText={t("dashboard.admin.accounts.edit")}
                        ariaLabel={t("dashboard.admin.accounts.editAria", { email: account.email })}
                        onClick={() => setAccountToEdit({ personId: account.personId!, email: account.email })}
                      >
                        <PencilSimpleIcon size={20} />
                      </ActionButtonWithTooltip>
                    )}
                    {isAdmin && !isStale && currentUser && account.id !== currentUser.id && (
                      <ActionButtonWithTooltip
                        tooltipText={t("dashboard.admin.accounts.delete.open")}
                        ariaLabel={t("dashboard.admin.accounts.delete.openAria", { email: account.email })}
                        onClick={() => setAccountToDelete(account)}
                      >
                        <TrashIcon size={20} />
                      </ActionButtonWithTooltip>
                    )}
                  </ActionCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {isTruncated && <Paragraph color="var(--color-grey-500)">{t("dashboard.admin.accounts.truncated")}</Paragraph>}

      {accountToManage && <ManageAccountDialog account={accountToManage} onClose={closeManage} />}

      {accountToDelete && <DeleteAccountDialog account={accountToDelete} onClose={closeDelete} />}

      {accountToEdit && (
        <EditNameDialog
          personId={accountToEdit.personId}
          email={accountToEdit.email}
          onClose={() => setAccountToEdit(null)}
        />
      )}
    </Container>
  );
}

export default Accounts;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-24);
  max-width: 960px;
`;

const Filters = styled.div`
  display: flex;
  gap: var(--spacing-12);
  align-items: center;

  @media (max-width: 767px) {
    flex-direction: column;
    align-items: stretch;
  }
`;
