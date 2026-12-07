import { apiPathAgent } from "@/config/constants";
import { useMutationQuery } from "@/hooks";
import { ApiAgentContactGet, ApiAgentContactPatch } from "need4deed-sdk";
import { useContactSavedToast } from "./useContactSavedToast";

export const useUpdateAgentContactMembership = (agentId: string, membershipId: number) => {
  const showSavedToast = useContactSavedToast(true);
  return useMutationQuery<ApiAgentContactPatch, { message: string; data: ApiAgentContactGet }>({
    apiPath: `${apiPathAgent}/${agentId}/contact/${membershipId}`,
    method: "patch",
    noToast: true,
    onSuccessCallback: showSavedToast,
    queryKeyToInvalidate: ["agent", agentId],
  });
};
