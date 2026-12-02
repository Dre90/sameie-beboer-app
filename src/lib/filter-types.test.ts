import { expect, test } from "vite-plus/test";
import {
  COMMENT_MAX_LENGTH,
  commentError,
  commentLength,
  formatDay,
  formatDays,
  isCommentField,
  isIsoDate,
  parseEventDates,
  normalizeComment,
} from "./filter-types";

test("normalizes line breaks and tabs and trims surrounding whitespace", () => {
  expect(normalizeComment("  Hund i bur \r\n  ok\t\n ")).toBe("Hund i bur \n  ok");
  expect(normalizeComment("a\rb")).toBe("a\nb");
  expect(normalizeComment(" \n\t ")).toBe("");
});

test("counts characters as code points, like Postgres char_length", () => {
  expect(commentLength("🐕🐕")).toBe(2);
  expect(commentLength("Hund i bur")).toBe(10);
  expect(commentLength("")).toBe(0);
});

test("accepts ordinary text, line breaks and emoji up to the limit", () => {
  for (const text of [
    "",
    "Hund i bur",
    "linje 1\nlinje 2",
    "Kode til porten: «ring på»",
    "👨‍👩‍👧 hjemme",
    "a".repeat(COMMENT_MAX_LENGTH),
    "🐕".repeat(COMMENT_MAX_LENGTH),
  ]) {
    expect(commentError(text), text).toBeNull();
  }
});

test("rejects text that is too long", () => {
  for (const text of ["a".repeat(COMMENT_MAX_LENGTH + 1), "🐕".repeat(COMMENT_MAX_LENGTH + 1)]) {
    expect(commentError(text)).toBe("Teksten er for lang. Maks 500 tegn.");
  }
});

test("rejects control characters, lone surrogates and bidi overrides", () => {
  for (const text of [
    "a\u0000b",
    "a\u0007b",
    "a\u007Fb",
    "a\u0085b",
    "\u202Eabc",
    "a\u2066b",
    `a${String.fromCharCode(0xd800)}b`,
  ]) {
    expect(commentError(text), JSON.stringify(text)).toBe(
      "Teksten inneholder tegn som ikke kan lagres.",
    );
  }
});

test("recognizes only the two comment fields", () => {
  expect(isCommentField("board_comment")).toBe(true);
  expect(isCommentField("craftsman_comment")).toBe(true);
  for (const field of ["response", "completion", "comment", "__proto__", ""]) {
    expect(isCommentField(field)).toBe(false);
  }
});

test("parses configured event dates into unique, valid, sorted ISO dates", () => {
  expect(parseEventDates("2026-12-16, 2026-12-14,2026-12-15,2026-12-14")).toEqual([
    "2026-12-14",
    "2026-12-15",
    "2026-12-16",
  ]);
  expect(parseEventDates("")).toEqual([]);
  expect(parseEventDates("2026-02-30,14.12.2026,2026-1-5,x,2026-12-14")).toEqual(["2026-12-14"]);
  expect(
    parseEventDates(
      "2026-12-01,2026-12-02,2026-12-03,2026-12-04,2026-12-05,2026-12-06,2026-12-07,2026-12-08",
    ),
  ).toHaveLength(7);
  expect(isIsoDate("2026-12-14")).toBe(true);
  expect(isIsoDate("2026-13-01")).toBe(false);
});

test("formats days as short Norwegian weekday and date", () => {
  expect(formatDay("2026-12-14")).toBe("Man 14. des");
  expect(formatDay("2026-12-15")).toBe("Tir 15. des");
  expect(formatDay("2026-12-16")).toBe("Ons 16. des");
  expect(formatDay("2027-01-03")).toBe("Søn 3. jan");
  expect(formatDays(["2026-12-14", "2026-12-16"])).toBe("Man 14. des, Ons 16. des");
  expect(formatDays([])).toBe("");
});
