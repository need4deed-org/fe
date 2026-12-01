import { isBefore, subMonths } from "date-fns";
import { berlinToday } from "need4deed-sdk";

type Contact = {
  appointmentDate?: Date | null;
  refugeeName?: string;
  refugeeNumber?: string;
};

const berlinDateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Berlin",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

const berlinDay = (instant: Date): Date => {
  const parts = Object.fromEntries(
    berlinDateFormat.formatToParts(instant).map(({ type, value }) => [type, Number(value)]),
  );
  return new Date(parts.year, parts.month - 1, parts.day);
};

export const isContactErased = (
  { appointmentDate, refugeeName, refugeeNumber }: Contact,
  today: Date = berlinToday(),
): boolean =>
  !!appointmentDate && !refugeeName && !refugeeNumber && isBefore(berlinDay(appointmentDate), subMonths(today, 1));
