import { startOfWeek } from "date-fns";

export const splitByWeek = <T>(items: T[], dateOf: (item: T) => Date | string, now: Date = new Date()) => {
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const thisWeek: T[] = [];
  const earlier: T[] = [];
  for (const item of items) {
    (new Date(dateOf(item)) >= weekStart ? thisWeek : earlier).push(item);
  }
  return { thisWeek, earlier };
};
