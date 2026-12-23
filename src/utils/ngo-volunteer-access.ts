import {
  AgentEngagementStatusType,
  ApiAgentGet,
  ApiUserGet,
  canModifyCommunication,
  TimedText,
  UserRole,
} from "need4deed-sdk";
import { isMaskedName } from "./masked-name";

type AgentEngagementRecord = Pick<ApiAgentGet, "id" | "statusEngagement">;

export function activeAgentIdsOf(agentIds: number[], currentAgents: (AgentEngagementRecord | undefined)[]): number[] {
  const activeIds = new Set(
    currentAgents
      .filter((agent): agent is AgentEngagementRecord =>
        Boolean(agent && agent.statusEngagement !== AgentEngagementStatusType.INACTIVE),
      )
      .map(({ id }) => id),
  );
  return agentIds.filter((id) => activeIds.has(id));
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

export function canModifyComment(
  comment: Pick<TimedText, "authorName">,
  user?: Pick<ApiUserGet, "role" | "fullName"> | null,
): boolean {
  if (!user) return false;
  if (user.role === UserRole.ADMIN || user.role === UserRole.COORDINATOR) {
    return true;
  }
  const viewerName = user.fullName.trim();
  return Boolean(viewerName) && comment.authorName.trim() === viewerName;
}
