import { OpportunityVolunteerStatusType } from "need4deed-sdk";

const SUGGEST_ONLY = [OpportunityVolunteerStatusType.PENDING];
const OWN_OPPORTUNITY = [
  OpportunityVolunteerStatusType.PENDING,
  OpportunityVolunteerStatusType.MATCHED,
  OpportunityVolunteerStatusType.ACTIVE,
];

export function ngoLinkStatuses(
  opportunityAgentId: number | null | undefined,
  volunteerOwnerAgentId: number | null | undefined,
): OpportunityVolunteerStatusType[] {
  return opportunityAgentId && opportunityAgentId === volunteerOwnerAgentId ? OWN_OPPORTUNITY : SUGGEST_ONLY;
}
