export type VolunteerExportScope =
  | { kind: "agent"; title: string }
  | { kind: "traeger" }
  | { kind: "perAgent"; count: number };

export function volunteerExportScope(
  projectId: number | undefined,
  agentIds: number[],
  traegerId: number | undefined,
  titleOf: (agentId: number) => string,
): VolunteerExportScope {
  if (projectId) return { kind: "agent", title: titleOf(projectId) };
  if (traegerId) return { kind: "traeger" };
  if (agentIds.length === 1) return { kind: "agent", title: titleOf(agentIds[0]) };
  return { kind: "perAgent", count: agentIds.length };
}

export function volunteerExportCriteria({
  filterLabels,
  search,
  opportunityTitle,
}: {
  filterLabels: string[];
  search?: string;
  opportunityTitle?: string;
}): { key: "search" | "opportunity" | "filter"; value: string }[] {
  const trimmed = search?.trim();
  return [
    ...(opportunityTitle ? [{ key: "opportunity" as const, value: opportunityTitle }] : []),
    ...(trimmed ? [{ key: "search" as const, value: trimmed }] : []),
    ...filterLabels.filter(Boolean).map((value) => ({ key: "filter" as const, value })),
  ];
}
