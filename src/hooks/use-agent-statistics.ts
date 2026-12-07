import { apiPathAgent, cacheTTL } from "@/config/constants";
import { useGetQuery } from "@/hooks/useGetQuery";
import { ApiAgentStatisticsGet, ApiAgentStatisticsQuery } from "need4deed-sdk";

export const useAgentStatistics = (agentId: number | undefined, query: ApiAgentStatisticsQuery, enabled = true) => {
  const searchParams = new URLSearchParams(
    Object.entries(query)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => [key, String(value)]),
  ).toString();

  const { data, isLoading, isError, isPlaceholderData } = useGetQuery<ApiAgentStatisticsGet>({
    queryKey: ["agent", String(agentId), "statistics", searchParams],
    apiPath: `${apiPathAgent}/${agentId}/statistics?${searchParams}`,
    staleTime: cacheTTL,
    enabled: enabled && agentId !== undefined,
    keepPreviousData: true,
    toastOnError: false,
  });

  return { statistics: data, isLoading, isError, isRefetching: isPlaceholderData };
};
