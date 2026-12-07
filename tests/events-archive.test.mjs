import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { loadModule } from "./helpers/load-module.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const translations = (lng) =>
  JSON.parse(fs.readFileSync(path.join(root, "public/locales", lng, "translations.json"), "utf8"));
const lookup = (dict, key) => key.split(".").reduce((node, part) => node?.[part], dict);

const { formatEventDate, getPastEvents, getUpcomingEvents, groupEventsByMonth } = loadModule("src/utils/events.ts");

const makeEvent = (overrides) => ({
  id: 1,
  active: true,
  listed: true,
  title: "Community Event",
  menuTitle: "Community Event",
  date: "2026-10-15T16:00:00.000Z",
  type: "party",
  address: "Kreuzberg, Berlin",
  description: "Full description",
  shortDescription: "Short summary",
  linkRSVP: null,
  hostName: "Need4Deed",
  ...overrides,
});

const referenceNow = new Date("2026-12-04T12:00:00+01:00"); // 2026-12-04 12:00 Europe/Berlin

test("getPastEvents and getUpcomingEvents split active listed events around start of today", () => {
  const events = [
    makeEvent({ id: 1, date: "2026-10-10T18:00:00+02:00" }), // Oct 10 (past)
    makeEvent({ id: 2, date: "2026-11-20T18:00:00+01:00" }), // Nov 20 (past)
    makeEvent({ id: 3, date: "2026-12-04T09:00:00+01:00" }), // Dec 4 (today -> upcoming)
    makeEvent({ id: 4, date: "2026-12-10T18:00:00+01:00" }), // Dec 10 (upcoming)
    makeEvent({ id: 5, active: false, date: "2026-10-05T18:00:00+02:00" }), // inactive past
    makeEvent({ id: 6, listed: false, date: "2026-10-06T18:00:00+02:00" }), // unlisted past
  ];

  const past = getPastEvents(events, referenceNow);
  const upcoming = getUpcomingEvents(events, referenceNow);

  assert.deepEqual(
    past.map((event) => event.id),
    [2, 1],
  );
  assert.deepEqual(
    upcoming.map((event) => event.id),
    [3, 4],
  );
});

test("getPastEvents uses dateEnd when set to determine if a multi-day event has ended", () => {
  const events = [
    makeEvent({
      id: 1,
      date: "2026-12-02T10:00:00+01:00",
      dateEnd: "2026-12-04T18:00:00+01:00", // ends today in Berlin -> still upcoming
    }),
    makeEvent({
      id: 2,
      date: "2026-12-01T10:00:00+01:00",
      dateEnd: "2026-12-03T23:59:00+01:00", // ended yesterday in Berlin -> past
    }),
  ];

  assert.deepEqual(
    getPastEvents(events, referenceNow).map((event) => event.id),
    [2],
  );
  assert.deepEqual(
    getUpcomingEvents(events, referenceNow).map((event) => event.id),
    [1],
  );
});

test("getPastEvents falls back to date when dateEnd is empty and uses Europe/Berlin day boundary", () => {
  const berlinMidnightNow = new Date("2026-12-03T23:30:00.000Z"); // 2026-12-04 00:30 in Europe/Berlin
  const events = [
    makeEvent({ id: 1, date: "2026-12-03T18:00:00.000Z", dateEnd: "" }), // empty dateEnd, Dec 3 in Berlin -> past
    makeEvent({ id: 2, date: "2026-12-03T23:15:00.000Z", dateEnd: null }), // Dec 4 00:15 in Berlin -> upcoming
  ];

  assert.deepEqual(
    getPastEvents(events, berlinMidnightNow).map((event) => event.id),
    [1],
  );
  assert.deepEqual(
    getUpcomingEvents(events, berlinMidnightNow).map((event) => event.id),
    [2],
  );
});

test("getPastEvents caps archive to events ended within the last 12 months", () => {
  const historicalNow = new Date("2024-06-15T12:00:00+02:00");
  const events = [
    makeEvent({ id: 1, date: "2023-06-14T18:00:00+02:00" }), // > 12 months ago -> excluded
    makeEvent({ id: 2, date: "2023-06-15T09:00:00+02:00" }), // exactly 12 months ago -> included
    makeEvent({
      id: 3,
      date: "2023-06-14T10:00:00+02:00",
      dateEnd: "2023-06-15T18:00:00+02:00", // started > 12 months ago, ended within 12 months -> included
    }),
    makeEvent({ id: 4, date: "2024-01-10T18:00:00+01:00" }), // 5 months ago -> included
  ];

  assert.deepEqual(
    getPastEvents(events, historicalNow).map((event) => event.id),
    [4, 2, 3],
  );
});

test("groupEventsByMonth groups newest-first events by Berlin month and year in en and de", () => {
  const past = getPastEvents(
    [
      makeEvent({ id: 1, date: "2026-09-12T15:00:00.000Z" }),
      makeEvent({ id: 2, date: "2026-09-30T22:30:00.000Z" }), // 2026-10-01 00:30 in Europe/Berlin
      makeEvent({ id: 3, date: "2026-10-22T17:00:00.000Z" }),
    ],
    referenceNow,
  );

  const enGroups = groupEventsByMonth(past, "en");
  assert.deepEqual(
    enGroups.map((group) => ({ key: group.key, label: group.label, ids: group.events.map((event) => event.id) })),
    [
      { key: "2026-10", label: "October 2026", ids: [3, 2] },
      { key: "2026-09", label: "September 2026", ids: [1] },
    ],
  );

  const deGroups = groupEventsByMonth(past, "de");
  assert.deepEqual(
    deGroups.map((group) => group.label),
    ["Oktober 2026", "September 2026"],
  );
});

test("formatEventDate formats single-day and multi-day dates in Europe/Berlin", () => {
  const singleDay = makeEvent({
    date: "2026-10-15T16:00:00.000Z",
    dateEnd: "2026-10-15T19:00:00.000Z",
  });
  const multiDay = makeEvent({
    date: "2026-10-15T16:00:00.000Z",
    dateEnd: "2026-10-16T19:00:00.000Z",
  });

  assert.equal(formatEventDate(singleDay, "en"), "October 15, 2026");
  assert.equal(formatEventDate(singleDay, "de"), "15. Oktober 2026");
  assert.equal(formatEventDate(multiDay, "en"), "October 15, 2026 – October 16, 2026");
});

test("archive translations exist in en and de and German uses capitalized informal Du", () => {
  const keys = [
    "eventPage.archive.heading",
    "eventPage.archive.intro",
    "eventPage.archive.filterLabel",
    "eventPage.archive.filterAll",
    "eventPage.archive.filterEvents",
    "eventPage.archive.filterWorkshops",
    "eventPage.archive.hostedBy",
    "eventPage.archive.emptyFilter",
  ];

  for (const lng of ["en", "de"]) {
    const dict = translations(lng);
    for (const key of keys) {
      const value = lookup(dict, key);
      assert.equal(typeof value, "string", `${lng}: ${key}`);
      assert.ok(value.trim().length > 0, `${lng}: ${key}`);
    }
    assert.match(lookup(dict, "eventPage.archive.hostedBy"), /\{\{name\}\}/, lng);
  }

  assert.match(lookup(translations("de"), "eventPage.archive.intro"), /\bDu\b/);
});
