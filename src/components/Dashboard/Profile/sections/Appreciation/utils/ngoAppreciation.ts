import { OpportunityVolunteerStatusType } from "need4deed-sdk";

const APPRECIABLE_MATCH_STATUSES: OpportunityVolunteerStatusType[] = [
  OpportunityVolunteerStatusType.MATCHED,
  OpportunityVolunteerStatusType.ACTIVE,
  OpportunityVolunteerStatusType.PAST,
];

export type AppreciationOpportunity = { id: number; title: string };

type Match = { opportunityId: number | string; status: OpportunityVolunteerStatusType; title: string };

export function appreciableOpportunities(matches: Match[], ownOpportunityIds: number[]): AppreciationOpportunity[] {
  return matches
    .filter(
      ({ opportunityId, status }) =>
        ownOpportunityIds.includes(Number(opportunityId)) && APPRECIABLE_MATCH_STATUSES.includes(status),
    )
    .map(({ opportunityId, title }) => ({ id: Number(opportunityId), title }));
}

export function canNgoAppreciate(ownsVolunteer: boolean, opportunities: AppreciationOpportunity[]): boolean {
  return ownsVolunteer || opportunities.length > 0;
}
