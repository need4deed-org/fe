import { ApiOptionLists, OpportunitySortField, OpportunityStatusType, QueryParamsKeys, SortOrder } from "need4deed-sdk";

import { STATUS_PARAM, VOLUNTEER_OPPORTUNITY_STATUSES } from "./Filters/constants";
import { OpportunityCardsFilter } from "./Filters/types";
import { isAppointmentSort, serializeOpportunityFilters } from "./helpers";

type OpportunityListFilterInput = {
  filter: OpportunityCardsFilter;
  apiFilterOptions?: ApiOptionLists;
  volunteerId?: string;
  agentId?: number;
  isVolunteer: boolean;
  defaultStatuses: OpportunityStatusType[];
};

export function buildOpportunityListFilter({
  filter,
  apiFilterOptions,
  volunteerId,
  agentId,
  isVolunteer,
  defaultStatuses,
}: OpportunityListFilterInput): URLSearchParams {
  const listFilter = serializeOpportunityFilters(filter, undefined, false, {
    serializeToIDs: true,
    apiFilterOptions,
    commuteSourceId: volunteerId,
  });

  if (volunteerId) {
    listFilter.set("volunteer", volunteerId);
  }
  if (agentId) {
    listFilter.set(QueryParamsKeys.AGENT, String(agentId));
  }
  if (isVolunteer) {
    listFilter.delete(STATUS_PARAM);
    VOLUNTEER_OPPORTUNITY_STATUSES.forEach((status) => listFilter.append(STATUS_PARAM, status));
  } else if (!listFilter.has(STATUS_PARAM)) {
    defaultStatuses.forEach((defaultStatus) => listFilter.append(STATUS_PARAM, defaultStatus));
  }
  return listFilter;
}

export function opportunityExportSort(sort: string): {
  sortOrder: SortOrder;
  sortBy?: OpportunitySortField;
} {
  if (!isAppointmentSort(sort)) return { sortOrder: sort as SortOrder };
  return {
    sortBy: OpportunitySortField.START_DATE,
    sortOrder: sort === "appointment-proximal" ? SortOrder.OldToNew : SortOrder.NewToOld,
  };
}
