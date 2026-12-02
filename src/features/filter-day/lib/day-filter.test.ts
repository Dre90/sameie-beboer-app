import { expect, test } from "vite-plus/test";
import type { UnitStatus } from "@/lib/filter-types";
import {
  ALL_DAYS,
  NO_DAY,
  dimmedUnitIds,
  localIsoDate,
  matchesDay,
  resolveDayFilter,
} from "./day-filter";

const days = ["2026-12-14", "2026-12-15", "2026-12-16"];
const unit = (id: string, preferred_days: string[]) => ({ id, preferred_days }) as UnitStatus;

test("formats the local calendar date, not the UTC date", () => {
  expect(localIsoDate(new Date(2026, 11, 14, 0, 30))).toBe("2026-12-14");
  expect(localIsoDate(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
});

test("keeps a valid choice, else defaults to today on an event day, else all", () => {
  expect(resolveDayFilter(null, days, "2026-12-15")).toBe("2026-12-15");
  expect(resolveDayFilter(null, days, "2026-12-01")).toBe(ALL_DAYS);
  expect(resolveDayFilter(ALL_DAYS, days, "2026-12-15")).toBe(ALL_DAYS);
  expect(resolveDayFilter(NO_DAY, days, "2026-12-15")).toBe(NO_DAY);
  expect(resolveDayFilter("2026-12-16", days, "2026-12-15")).toBe("2026-12-16");
  expect(resolveDayFilter("2026-12-20", days, "2026-12-01")).toBe(ALL_DAYS);
  expect(resolveDayFilter(null, [], "2026-12-15")).toBe(ALL_DAYS);
  expect(resolveDayFilter(NO_DAY, [], "2026-12-15")).toBe(ALL_DAYS);
});

test("matches units by chosen day, missing day or all", () => {
  const both = unit("B24", ["2026-12-14", "2026-12-16"]);
  const none = unit("A11", []);
  expect(matchesDay(both, ALL_DAYS) && matchesDay(none, ALL_DAYS)).toBe(true);
  expect(matchesDay(both, "2026-12-16")).toBe(true);
  expect(matchesDay(both, "2026-12-15")).toBe(false);
  expect(matchesDay(none, NO_DAY)).toBe(true);
  expect(matchesDay(both, NO_DAY)).toBe(false);
  expect(dimmedUnitIds([both, none], ALL_DAYS)).toBeUndefined();
  expect(dimmedUnitIds([both, none], "2026-12-14")).toEqual(new Set(["A11"]));
  expect(dimmedUnitIds([both, none], NO_DAY)).toEqual(new Set(["B24"]));
});
