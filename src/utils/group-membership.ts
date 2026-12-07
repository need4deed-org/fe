import { AgentRoleType, type ApiAgentMembership, type ApiGroupMembershipSummary, type ApiUserGet } from "need4deed-sdk";

export function managedGroups(user: Pick<ApiUserGet, "groupMemberships"> | undefined): ApiGroupMembershipSummary[] {
  return (user?.groupMemberships ?? []).filter(({ isManager }) => isManager);
}

export type GroupAgentMembers = {
  agentId: number;
  agentTitle: string;
  members: ApiAgentMembership[];
};

export function groupMembersByAgent(
  agentIds: number[],
  memberships: ApiAgentMembership[],
  titleOf: (agentId: number) => string | undefined,
): GroupAgentMembers[] {
  return agentIds
    .map((agentId) => {
      const members = memberships
        .filter((membership) => membership.agentId === agentId)
        .sort((a, b) => memberName(a).localeCompare(memberName(b)));
      return {
        agentId,
        agentTitle: members[0]?.agentTitle || titleOf(agentId) || String(agentId),
        members,
      };
    })
    .sort((a, b) => a.agentTitle.localeCompare(b.agentTitle));
}

export function memberName({ person }: Pick<ApiAgentMembership, "person">): string {
  return [person?.firstName, person?.lastName].filter(Boolean).join(" ") || person?.email || "";
}

export function canManageMember(
  membership: Pick<ApiAgentMembership, "person" | "role">,
  personId: number | null | undefined,
): boolean {
  return personId != null && membership.person?.id !== personId && membership.role !== AgentRoleType.MANAGER;
}

export const MANAGEABLE_ROLES = Object.values(AgentRoleType).filter((role) => role !== AgentRoleType.MANAGER);
