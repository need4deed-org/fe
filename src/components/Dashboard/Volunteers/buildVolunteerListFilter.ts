import { ApiOptionLists, QueryParamsKeys, VolunteerStateEngagementType } from "need4deed-sdk";

import { VolunteerCardsFilter } from "./Filters/types";
import { serializeFilters } from "./helpers";

type VolunteerListFilterInput = {
  filter: VolunteerCardsFilter;
  apiFilterOptions?: ApiOptionLists;
  opportunityId?: string;
  ownerAgents?: string[];
  defaultEngagements: VolunteerStateEngagementType[];
};

export function buildVolunteerListFilter({
  filter,
  apiFilterOptions,
  opportunityId,
  ownerAgents,
  defaultEngagements,
}: VolunteerListFilterInput): { listFilter: URLSearchParams; emailsFilter: URLSearchParams } {
  const listFilter = serializeFilters(filter, undefined, false, {
    serializeToIDs: true,
    apiFilterOptions,
    commuteSourceId: opportunityId,
  }) as URLSearchParams;

  if (opportunityId) {
    listFilter.set("opportunity", opportunityId);
  }
  ownerAgents?.forEach((owner) => listFilter.append(QueryParamsKeys.OWNER_AGENT, owner));

  const emailsFilter = new URLSearchParams(listFilter);

  if (!listFilter.has(QueryParamsKeys.ENGAGEMENT)) {
    defaultEngagements.forEach((defaultEngagement) =>
      listFilter.append(QueryParamsKeys.ENGAGEMENT, defaultEngagement.replace(/^vol-/, "")),
    );
  }
  return { listFilter, emailsFilter };
}
