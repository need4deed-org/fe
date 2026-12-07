import { OPERATOR_MIN_CHARS } from "@/constants/operators";

const normalize = (value: string | undefined) => (value ?? "").trim().toLowerCase();

export function matchOperators(titles: string[], value: string | undefined): string[] {
  const query = normalize(value);
  if (query.length < OPERATOR_MIN_CHARS) return [];
  return titles.filter((title) => title.toLowerCase().includes(query));
}

export function canonicalOperator(titles: string[], value: string | undefined): string | undefined {
  const query = normalize(value);
  return query ? titles.find((title) => title.toLowerCase() === query) : undefined;
}

export function isOperatorNotFound(titles: string[], value: string | undefined): boolean {
  return (
    titles.length > 0 && normalize(value).length >= OPERATOR_MIN_CHARS && matchOperators(titles, value).length === 0
  );
}
