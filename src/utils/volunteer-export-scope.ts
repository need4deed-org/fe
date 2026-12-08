export type VolunteerExportScope =
  | { kind: "agent"; title: string }
  | { kind: "traeger" }
  | { kind: "perAgent"; count: number };

export function volunteerExportScope(
  exportAgentIds: number[],
  projectId: number | undefined,
  traegerId: number | undefined,
  titleOf: (agentId: number) => string,
): VolunteerExportScope {
  if (!projectId && traegerId) return { kind: "traeger" };
  if (exportAgentIds.length === 1) return { kind: "agent", title: titleOf(exportAgentIds[0]) };
  return { kind: "perAgent", count: exportAgentIds.length };
}

export type VolunteerExportCriterion = {
  key: "opportunity" | "search" | "engagement" | "filter";
  value: string;
};

export function volunteerExportCriteria({
  filters,
  search,
  opportunity,
  defaultEngagements,
}: {
  filters: { label: string; group?: string }[];
  search?: string;
  opportunity?: string;
  defaultEngagements: string[];
}): VolunteerExportCriterion[] {
  const trimmed = search?.trim();
  return [
    ...(opportunity ? [{ key: "opportunity" as const, value: opportunity }] : []),
    ...(trimmed ? [{ key: "search" as const, value: trimmed }] : []),
    ...(defaultEngagements.length > 0 ? [{ key: "engagement" as const, value: defaultEngagements.join(", ") }] : []),
    ...filters
      .filter(({ label }) => Boolean(label))
      .map(({ label, group }) => ({ key: "filter" as const, value: group ? `${group}: ${label}` : label })),
  ];
}
