import { apiPathOpportunity } from "@/config/constants";
import { useGetQuery } from "@/hooks/useGetQuery";
import { mutateData, useMutationQuery } from "@/hooks/useMutationQuery";
import { ApiOpportunityFeedbackGet, ApiOpportunityFeedbackPatch, ApiOpportunityFeedbackPost } from "need4deed-sdk";

export const useOpportunityFeedback = (opportunityId: number, enabled: boolean) => {
  const apiPath = `${apiPathOpportunity}/${opportunityId}/feedback`;
  const queryKey = ["opportunity", String(opportunityId), "feedback"];

  const {
    data: feedback = [],
    isLoading,
    isError,
  } = useGetQuery<ApiOpportunityFeedbackGet[]>({
    queryKey,
    apiPath,
    enabled,
    toastOnError: false,
  });

  const { mutate: addFeedback, isPending: isAdding } = useMutationQuery<ApiOpportunityFeedbackPost, unknown>({
    apiPath,
    method: "post",
    successMessage: "dashboard.opportunityFeedback.added",
    queryKeyToInvalidate: queryKey,
  });

  const { mutate: editFeedback, isPending: isEditing } = useMutationQuery<
    { id: number; data: ApiOpportunityFeedbackPatch },
    unknown
  >({
    mutationFn: ({ id, data }) => mutateData(`${apiPath}/${id}`, "patch", data),
    successMessage: "dashboard.opportunityFeedback.updated",
    queryKeyToInvalidate: queryKey,
  });

  return {
    feedback,
    isLoaded: enabled && !isLoading && !isError,
    addFeedback,
    isAdding,
    editFeedback,
    isEditing,
  };
};
