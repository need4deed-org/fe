import { apiPathAgent } from "@/config/constants";
import { useMutationQuery } from "@/hooks";
import { ApiAgentContactGet, ApiAgentContactPost } from "need4deed-sdk";
import { useContactSavedToast } from "./useContactSavedToast";

export const useCreateAgentContact = (agentId: string) => {
  const showSavedToast = useContactSavedToast(false);
  return useMutationQuery<ApiAgentContactPost, { message: string; data: ApiAgentContactGet }>({
    apiPath: `${apiPathAgent}/${agentId}/contact`,
    method: "post",
    noToast: true,
    onSuccessCallback: showSavedToast,
    queryKeyToInvalidate: ["agent", agentId],
  });
};
