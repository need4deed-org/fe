import { apiPathVolunteer } from "@/config/constants";
import axios from "axios";

import { useMutationQuery } from "./useMutationQuery";

type AssignVolunteerOwner = { volunteerId: number; ownerAgentId: number | null };

export function useAssignVolunteerOwner() {
  return useMutationQuery<AssignVolunteerOwner, unknown>({
    mutationFn: ({ volunteerId, ownerAgentId }) =>
      axios.patch(`${apiPathVolunteer}/${volunteerId}`, { ownerAgentId }).then((res) => res.data),
    successMessage: "dashboard.admin.ngoVolunteers.owner.saved",
    queryKeyToInvalidate: ["volunteer"],
  });
}
