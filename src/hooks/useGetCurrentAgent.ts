import { apiPathMe, AUTH_HINT_COOKIE_NAME, cacheTTL, USER_QUERY_KEY } from "@/config/constants";
import { agentQueryOptions } from "@/hooks/agent-query";
import { useGetQuery } from "@/hooks";
import { getCookie } from "@/utils/helpers";
import { useQueries } from "@tanstack/react-query";
import { ApiUserGet, Lang } from "need4deed-sdk";
import { useParams } from "next/navigation";

export const useGetCurrentAgent = () => {
  const { lang } = useParams<{ lang: Lang }>();
  const isLoggedIn = getCookie(AUTH_HINT_COOKIE_NAME) === "true";

  const { data: user, isLoading: userLoading } = useGetQuery<ApiUserGet & { agentId?: number }>({
    queryKey: USER_QUERY_KEY,
    apiPath: apiPathMe,
    staleTime: cacheTTL,
    enabled: isLoggedIn,
  });

  const agentId = user?.agentId;
  const volunteerId = user?.volunteerId;
  const userRole = user?.role;
  const agentIds = user?.agentMemberships?.map((agent) => agent.agentId) ?? [];

  const agentQueries = useQueries({
    queries: (agentIds ?? []).map((id) => agentQueryOptions(id, lang)),
  });

  const currentAgents = agentQueries.map((q) => q.data?.data);
  const traegerIds = new Set(currentAgents.map((agent) => agent?.organization?.id ?? null));
  const [sharedTraegerId] = traegerIds;
  const traegerId = agentIds.length > 1 && traegerIds.size === 1 && sharedTraegerId ? sharedTraegerId : undefined;

  return {
    agentId,
    agentIds,
    isLoading: userLoading || agentQueries.some((q) => q.isLoading),
    currentAgents,
    traegerId,
    volunteerId,
    userRole,
  };
};
