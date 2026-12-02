import { apiPathAgentRegister, cacheTTL } from "@/config/constants";
import { ApiOrganizationGetList } from "need4deed-sdk";
import { registerPath } from "@/components/AgentRegistration/helpers";
import { useGetQuery } from "./useGetQuery";

export const useGetRegistrationOrganizations = (token: string | null, enabled: boolean) => {
  const {
    data = [],
    isLoading,
    isError,
  } = useGetQuery<ApiOrganizationGetList[]>({
    queryKey: ["registration-organizations"],
    apiPath: registerPath(`${apiPathAgentRegister}/organizations`, token),
    staleTime: cacheTTL,
    enabled,
  });
  return { organizations: data, isLoading, isError };
};
