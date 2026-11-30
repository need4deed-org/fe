import { apiPathVolunteer } from "@/config/constants";
import { useQueryClient } from "@tanstack/react-query";
import { ApiVolunteerGet } from "need4deed-sdk";

import { mutateData, useMutationQuery } from "./useMutationQuery";

type AssignVolunteerOwner = { volunteerId: number; ownerAgentId: number | null };
type AssignVolunteerOwnerResponse = { message: string; data?: ApiVolunteerGet };

export function useAssignVolunteerOwner() {
  const queryClient = useQueryClient();
  return useMutationQuery<AssignVolunteerOwner, AssignVolunteerOwnerResponse>({
    mutationFn: ({ volunteerId, ownerAgentId }) =>
      mutateData<{ ownerAgentId: number | null }, AssignVolunteerOwnerResponse>(
        `${apiPathVolunteer}/${volunteerId}`,
        "patch",
        { ownerAgentId },
      ),
    onSuccessCallback: () => {
      queryClient.invalidateQueries({ queryKey: ["volunteers"] });
      queryClient.invalidateQueries({ queryKey: ["opportunity-volunteers"] });
    },
    noToast: true,
  });
}
