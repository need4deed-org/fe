import axios from "axios";
import { ApiGroupGet, ApiGroupPost, ApiOrganizationGetList } from "need4deed-sdk";

export type GroupScope = "organization" | "agent";

export const GROUP_TITLE_MAX_LENGTH = 255;

export const TableCellWidth = {
  Volunteers: "150px",
  Opportunities: "150px",
  Accounts: "110px",
  Action: "104px",
} as const;

export const isValidGroupTitle = (title: string): boolean => {
  const trimmed = title.trim();
  return trimmed.length > 0 && trimmed.length <= GROUP_TITLE_MAX_LENGTH;
};

export const getGroupScope = (group: ApiGroupGet): { kind: GroupScope; targetId: number; targetTitle: string } =>
  group.organizationId !== null
    ? { kind: "organization", targetId: group.organizationId, targetTitle: group.organizationTitle }
    : { kind: "agent", targetId: group.agentId, targetTitle: group.agentTitle };

export const getUsedScopeIds = (groups: ApiGroupGet[]) => {
  const organizationIds = new Set<number>();
  const agentIds = new Set<number>();

  for (const group of groups) {
    if (group.organizationId !== null) {
      organizationIds.add(group.organizationId);
    } else {
      agentIds.add(group.agentId);
    }
  }

  return { organizationIds, agentIds };
};

export const sortOrganizations = (organizations: ApiOrganizationGetList[], locale: string): ApiOrganizationGetList[] =>
  [...organizations].sort((a, b) => a.title.localeCompare(b.title, locale));

export const buildCreateGroupPayload = (
  scope: GroupScope,
  targetId: number | undefined,
  title: string,
): ApiGroupPost | null => {
  const trimmed = title.trim();
  if (!trimmed || trimmed.length > GROUP_TITLE_MAX_LENGTH || !targetId) return null;

  return scope === "organization"
    ? { title: trimmed, organizationId: targetId }
    : { title: trimmed, agentId: targetId };
};

const CONFLICT_MESSAGE_PATTERNS: Array<{ pattern: RegExp; key: string }> = [
  {
    pattern: /^Organization \(id:\d+\) already has a group\.$/,
    key: "dashboard.admin.groups.errors.organizationHasGroup",
  },
  {
    pattern: /^One or more agents in organization \(id:\d+\) already belong to a group\.$/,
    key: "dashboard.admin.groups.errors.organizationAgentHasGroup",
  },
  { pattern: /^Agent \(id:\d+\) already has a group\.$/, key: "dashboard.admin.groups.errors.agentHasGroup" },
  {
    pattern: /^Agent \(id:\d+\) already belongs to an organization group\.$/,
    key: "dashboard.admin.groups.errors.agentInOrganizationGroup",
  },
];

const ORPHANAGE_AGENT_MESSAGE = "The need4deed orphanage agent cannot be a group.";

export const getCreateGroupErrorKey = (error: unknown): string | undefined => {
  if (!axios.isAxiosError<{ message?: string }>(error)) return undefined;

  const status = error.response?.status;
  const message = error.response?.data?.message;

  if (status === 409) {
    const match = message ? CONFLICT_MESSAGE_PATTERNS.find(({ pattern }) => pattern.test(message)) : undefined;
    return match?.key ?? "dashboard.admin.groups.errors.conflict";
  }

  if (status === 400 && message === ORPHANAGE_AGENT_MESSAGE) {
    return "dashboard.admin.groups.errors.orphanageAgent";
  }

  return undefined;
};
