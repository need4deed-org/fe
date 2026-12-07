export const OPERATOR_MIN_CHARS = 3;

export function matchOperators(titles: string[], value: string | undefined): string[] {
  const query = (value ?? "").trim().toLowerCase();
  if (query.length < OPERATOR_MIN_CHARS) return [];
  return titles.filter((title) => title.toLowerCase().includes(query));
}

export function hasOperatorQuery(value: string | undefined): boolean {
  return (value ?? "").trim().length >= OPERATOR_MIN_CHARS;
}
