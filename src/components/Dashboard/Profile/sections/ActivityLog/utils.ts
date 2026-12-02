import { ApiActivityLogEntry } from "need4deed-sdk";

export const sumHours = (entries: ApiActivityLogEntry[]): number =>
  entries.reduce((total, entry) => total + (Number(entry.hours) || 0), 0);

export const MAX_HOURS_PER_ENTRY = 24;

export const formatHours = (hours: number, language = "de"): string =>
  new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(hours);
