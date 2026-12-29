import { ApiCommunicationGet } from "need4deed-sdk";

export type OpportunityEmailNote = ApiCommunicationGet & { note: string };

export function getOpportunityEmailNotes(
  communications: ApiCommunicationGet[],
  opportunityId: number,
): OpportunityEmailNote[] {
  return communications
    .filter(
      (entry): entry is OpportunityEmailNote => entry.opportunityId === opportunityId && Boolean(entry.note?.trim()),
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
