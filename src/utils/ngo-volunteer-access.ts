import { AgentEngagementStatusType, canModifyCommunication, UserRole } from "need4deed-sdk";
import { isMaskedName } from "./masked-name";

type AgentSummary = {
  id?: number;
  statusEngagement?: AgentEngagementStatusType;
};

export function activeAgentIdsOf(agentIds: number[], currentAgents: (AgentSummary | undefined)[]): number[] {
  const inactiveIds = new Set(
    currentAgents
      .filter((agent): agent is AgentSummary & { id: number } =>
        Boolean(agent?.id && agent.statusEngagement === AgentEngagementStatusType.INACTIVE),
      )
      .map(({ id }) => id),
  );
  return agentIds.filter((id) => !inactiveIds.has(id));
}

export type VolunteerProfileAccessInput = {
  isAuthorized: boolean;
  isOwnProfile: boolean;
  isAgent: boolean;
  isAgentAccessLoading: boolean;
  ownsVolunteer: boolean;
  isMatchedToOwnOpportunity: boolean;
};

export type VolunteerProfileAccess = {
  canSeeFullProfile: boolean;
  canEditProfile: boolean;
  canManageVolunteer: boolean;
  canViewDocumentFiles: boolean;
};

export function resolveVolunteerProfileAccess({
  isAuthorized,
  isOwnProfile,
  isAgent,
  isAgentAccessLoading,
  ownsVolunteer,
  isMatchedToOwnOpportunity,
}: VolunteerProfileAccessInput): VolunteerProfileAccess {
  const ngoReady = isAgent && !isAgentAccessLoading;
  const ngoOwns = ngoReady && ownsVolunteer;
  const ngoFullProfile = ngoReady && (ownsVolunteer || isMatchedToOwnOpportunity);

  return {
    canSeeFullProfile: isAuthorized || isOwnProfile || ngoFullProfile,
    canEditProfile: isAuthorized || isOwnProfile || ngoOwns,
    canManageVolunteer: isAuthorized || ngoOwns,
    canViewDocumentFiles: isAuthorized || ngoFullProfile,
  };
}

export function formatVolunteerDisplayName(
  person: { firstName: string; lastName?: string | null },
  showFullName: boolean,
): string {
  if (!showFullName || !person.lastName || isMaskedName(person.lastName)) {
    return person.firstName;
  }
  return [person.firstName, person.lastName].filter(Boolean).join(" ");
}

export function canModifyVolunteerCommunication(
  communication: { userId?: number | null },
  user?: { id: number; role: UserRole } | null,
): boolean {
  if (!user) return false;
  if (user.role === UserRole.AGENT) {
    return communication.userId === user.id;
  }
  return canModifyCommunication(communication, user);
}
