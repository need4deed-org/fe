"use client";
import { Button } from "@/components/core/button";
import { apiPathAgentMembership } from "@/config/constants";
import { useGetQuery, useMutationQuery } from "@/hooks";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { MEMBERSHIPS_ACTIVE_KEY, MEMBERSHIPS_PENDING_KEY } from "@/hooks/use-group-members";
import { managedGroups } from "@/utils/group-membership";
import axios from "axios";
import { AgentMembershipStatus, AgentRoleType, ApiAgentMembership, UserRole } from "need4deed-sdk";
import { useTranslation } from "react-i18next";
import { Actions, Meta, Panel, Row, Title } from "./styled";

const PENDING_KEY = MEMBERSHIPS_PENDING_KEY;

type Props = { agentIds?: number[] };

export function PendingMemberships({ agentIds }: Props = {}) {
  const { t } = useTranslation();

  const user = useCurrentUser(true);
  const isStaff = user?.role === UserRole.COORDINATOR || user?.role === UserRole.ADMIN;
  const canModerate = isStaff || managedGroups(user).length > 0;

  const { data } = useGetQuery<ApiAgentMembership[]>({
    queryKey: PENDING_KEY,
    apiPath: `${apiPathAgentMembership}?status=${AgentMembershipStatus.PENDING}`,
    enabled: canModerate,
  });

  const approve = useMutationQuery<number, unknown>({
    mutationFn: (id) =>
      axios.patch(`${apiPathAgentMembership}/${id}`, { status: AgentMembershipStatus.ACTIVE }).then((r) => r.data),
    successMessage: "dashboard.agents.pendingMemberships.approved",
    queryKeyToInvalidate: [PENDING_KEY, MEMBERSHIPS_ACTIVE_KEY],
  });

  const reject = useMutationQuery<number, unknown>({
    mutationFn: (id) => axios.delete(`${apiPathAgentMembership}/${id}`).then((r) => r.data),
    successMessage: "dashboard.agents.pendingMemberships.rejected",
    queryKeyToInvalidate: PENDING_KEY,
  });

  const memberships = (data ?? []).filter(({ agentId }) => !agentIds || agentIds.includes(agentId));
  if (!canModerate || memberships.length === 0) return null;

  const busy = approve.isPending || reject.isPending;

  return (
    <Panel data-testid="pending-memberships">
      <Title>{t("dashboard.agents.pendingMemberships.title", { count: memberships.length })}</Title>
      {memberships.map((m) => {
        const name = `${m.person?.firstName ?? ""} ${m.person?.lastName ?? ""}`.trim();
        return (
          <Row key={m.id}>
            <Meta>
              <strong>{name || m.person?.email}</strong>
              <span>{t("dashboard.agents.pendingMemberships.requestsToJoin", { org: m.agentTitle })}</span>
              <span>{m.person?.email}</span>
            </Meta>
            {!isStaff && (m.role === AgentRoleType.MANAGER || m.person?.id === user?.personId) ? (
              <span>
                {t(
                  m.person?.id === user?.personId
                    ? "dashboard.agents.pendingMemberships.ownRequest"
                    : "dashboard.agents.pendingMemberships.staffOnly",
                )}
              </span>
            ) : (
              <Actions>
                <Button
                  text={t("dashboard.agents.pendingMemberships.approve")}
                  backgroundcolor="var(--color-aubergine)"
                  textColor="var(--color-white)"
                  onClick={() => approve.mutate(m.id)}
                  disabled={busy}
                />
                <Button
                  text={t("dashboard.agents.pendingMemberships.reject")}
                  backgroundcolor="var(--color-white)"
                  textColor="var(--color-aubergine)"
                  border="1px solid var(--color-aubergine)"
                  onClick={() => reject.mutate(m.id)}
                  disabled={busy}
                />
              </Actions>
            )}
          </Row>
        );
      })}
    </Panel>
  );
}
