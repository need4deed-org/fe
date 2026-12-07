import { ROUTES } from "@/constants/routes";
import { eventRegisterAnchor } from "@/config/constants";
import type { ApiEventN4DGetList } from "need4deed-sdk";

const DEFAULT_EVENT_TIME_ZONE = "Europe/Berlin";

export interface EventMonthGroup {
  key: string;
  label: string;
  events: ApiEventN4DGetList[];
}

function createDatePartsFormatter(timeZone: string) {
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone,
  });
}

const defaultDatePartsFormatter = createDatePartsFormatter(DEFAULT_EVENT_TIME_ZONE);

function getDatePartsFormatter(timeZone: string) {
  return timeZone === DEFAULT_EVENT_TIME_ZONE ? defaultDatePartsFormatter : createDatePartsFormatter(timeZone);
}

function getDateParts(date: Date, formatter: Intl.DateTimeFormat) {
  const parts = formatter.formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value ?? String(date.getFullYear());
  const month = parts.find((part) => part.type === "month")?.value ?? String(date.getMonth() + 1).padStart(2, "0");
  const day = parts.find((part) => part.type === "day")?.value ?? String(date.getDate()).padStart(2, "0");
  return { year, month, day };
}

function getDateKey(date: Date, formatter: Intl.DateTimeFormat) {
  const { year, month, day } = getDateParts(date, formatter);
  return `${year}-${month}-${day}`;
}

function getMonthKey(date: Date, formatter: Intl.DateTimeFormat) {
  const { year, month } = getDateParts(date, formatter);
  return `${year}-${month}`;
}

function getEventEndDate(event: Pick<ApiEventN4DGetList, "date" | "dateEnd">) {
  if (event.dateEnd) {
    const parsedEnd = new Date(event.dateEnd);
    if (!Number.isNaN(parsedEnd.getTime())) return parsedEnd;
  }
  const parsedStart = new Date(event.date);
  return Number.isNaN(parsedStart.getTime()) ? null : parsedStart;
}

export function getUpcomingEvents(
  events?: ApiEventN4DGetList[],
  now: Date = new Date(),
  timeZone: string = DEFAULT_EVENT_TIME_ZONE,
) {
  const formatter = getDatePartsFormatter(timeZone);
  const todayKey = getDateKey(now, formatter);

  return (events ?? [])
    .filter((event) => {
      if (!event.active || event.listed === false) return false;
      const endDate = getEventEndDate(event);
      return endDate !== null && getDateKey(endDate, formatter) >= todayKey;
    })
    .sort((first, second) => new Date(first.date).getTime() - new Date(second.date).getTime());
}

function isRecentEvent(endDateKey: string, now: Date, formatter: Intl.DateTimeFormat) {
  const { year, month, day } = getDateParts(now, formatter);
  const cutOffKey = `${Number(year) - 1}-${month}-${day}`;
  return endDateKey >= cutOffKey;
}

export function getPastEvents(
  events?: ApiEventN4DGetList[],
  now: Date = new Date(),
  timeZone: string = DEFAULT_EVENT_TIME_ZONE,
) {
  const formatter = getDatePartsFormatter(timeZone);
  const todayKey = getDateKey(now, formatter);

  return (events ?? [])
    .filter((event) => {
      if (!event.active || event.listed === false) return false;
      const endDate = getEventEndDate(event);
      if (endDate === null) return false;
      const endDateKey = getDateKey(endDate, formatter);
      return endDateKey < todayKey && isRecentEvent(endDateKey, now, formatter);
    })
    .sort((first, second) => new Date(second.date).getTime() - new Date(first.date).getTime());
}

export function groupEventsByMonth(
  events: ApiEventN4DGetList[],
  locale: string,
  timeZone: string = DEFAULT_EVENT_TIME_ZONE,
): EventMonthGroup[] {
  const partsFormatter = getDatePartsFormatter(timeZone);
  const labelFormatter = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone,
  });
  const groups = new Map<string, EventMonthGroup>();

  for (const event of events) {
    const date = new Date(event.date);
    const key = getMonthKey(date, partsFormatter);
    const existing = groups.get(key);
    if (existing) {
      existing.events.push(event);
    } else {
      groups.set(key, {
        key,
        label: labelFormatter.format(date),
        events: [event],
      });
    }
  }

  return Array.from(groups.values());
}

export function formatEventDate(event: ApiEventN4DGetList, locale: string, timeZone: string = DEFAULT_EVENT_TIME_ZONE) {
  const format = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  });
  const start = format.format(new Date(event.date));
  if (!event.dateEnd) return start;

  const end = format.format(new Date(event.dateEnd));
  return start === end ? start : `${start} – ${end}`;
}

export function getHttpUrl(value?: string | null) {
  if (!value) return undefined;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export function getEventRegistrationHref(event: Pick<ApiEventN4DGetList, "id" | "linkRSVP">, language: string) {
  return getHttpUrl(event.linkRSVP) ?? `${ROUTES.event(language, event.id)}#${eventRegisterAnchor}`;
}
