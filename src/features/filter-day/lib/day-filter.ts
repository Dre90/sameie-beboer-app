import type { UnitStatus } from "@/lib/filter-types";

/** "all", one of the event dates (YYYY-MM-DD), or "none" for units without a chosen day. */
export type DayFilter = string;

export const ALL_DAYS = "all";
export const NO_DAY = "none";

export function localIsoDate(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The user's choice if still valid, otherwise today when it is an event day, otherwise all. */
export function resolveDayFilter(
  chosen: DayFilter | null,
  eventDates: readonly string[],
  today: string,
): DayFilter {
  if (eventDates.length === 0) return ALL_DAYS;
  if (chosen === ALL_DAYS || chosen === NO_DAY) return chosen;
  if (chosen && eventDates.includes(chosen)) return chosen;
  return eventDates.includes(today) ? today : ALL_DAYS;
}

export function matchesDay(unit: UnitStatus, filter: DayFilter) {
  if (filter === ALL_DAYS) return true;
  if (filter === NO_DAY) return unit.preferred_days.length === 0;
  return unit.preferred_days.includes(filter);
}

/** Units to fade for the filter, or undefined when nothing is filtered. */
export function dimmedUnitIds(units: readonly UnitStatus[], filter: DayFilter) {
  if (filter === ALL_DAYS) return undefined;
  return new Set(units.filter((unit) => !matchesDay(unit, filter)).map((unit) => unit.id));
}
