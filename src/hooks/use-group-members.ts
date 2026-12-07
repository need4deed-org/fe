import { apiPathAgent, apiPathAgentMembership, cacheTTL } from "@/config/constants";
import { useGetQuery } from "@/hooks/useGetQuery";
import { useQueries } from "@tanstack/react-query";
import axios from "axios";
import { AgentMembershipStatus, ApiAgentGet, ApiAgentMembership, Lang } from "need4deed-sdk";
import { useParams } from "next/navigation";

export const MEMBERSHIPS_PENDING_KEY = ["agent-memberships", AgentMembershipStatus.PENDING];
export const MEMBERSHIPS_ACTIVE_KEY = ["agent-memberships", AgentMembershipStatus.ACTIVE];

export const useActiveMemberships = (enabled: boolean) =>
  useGetQuery<ApiAgentMembership[]>({
    queryKey: MEMBERSHIPS_ACTIVE_KEY,
    apiPath: `${apiPathAgentMembership}?status=${AgentMembershipStatus.ACTIVE}`,
    enabled,
  });

export const useAgentTitles = (agentIds: number[]) => {
  const { lang } = useParams<{ lang: Lang }>();
  const queries = useQueries({
    queries: agentIds.map((id) => ({
      queryKey: ["agent", String(id), lang],
      queryFn: async () => (await axios.get<{ data: ApiAgentGet }>(`${apiPathAgent}/${id}`)).data,
      staleTime: cacheTTL,
    })),
  });
  const titles = new Map(agentIds.map((id, index) => [id, queries[index]?.data?.data?.title]));
  return (agentId: number) => titles.get(agentId);
};
