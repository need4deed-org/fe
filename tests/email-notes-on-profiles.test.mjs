import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { loadModule } from "./helpers/load-module.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dashboard = (lng) =>
  JSON.parse(fs.readFileSync(path.join(root, "public/locales", lng, "translations.json"), "utf8")).dashboard;

const { getOpportunityEmailNotes } = loadModule(
  "src/components/Dashboard/Profile/sections/OpportunityVolunteers/get-opportunity-email-notes.ts",
);

test("email note texts exist in en and de", () => {
  for (const lng of ["en", "de"]) {
    assert.equal(typeof dashboard(lng).communicationSection.note, "string", `${lng}: communicationSection.note`);
    assert.equal(typeof dashboard(lng).opportunities.emailNotes, "string", `${lng}: opportunities.emailNotes`);
  }
});

test("keeps only this opportunity's communications with a note, newest first", () => {
  const communications = [
    { id: 1, opportunityId: 7, note: "older", date: "2026-12-01T10:00:00Z" },
    { id: 2, opportunityId: 7, note: "newer", date: "2026-12-10T10:00:00Z" },
    { id: 3, opportunityId: 8, note: "other opportunity", date: "2026-12-11T10:00:00Z" },
    { id: 4, opportunityId: 7, date: "2026-12-12T10:00:00Z" },
    { id: 5, opportunityId: 7, note: "   ", date: "2026-12-13T10:00:00Z" },
    { id: 6, note: "no opportunity", date: "2026-12-14T10:00:00Z" },
  ];

  assert.deepEqual(
    getOpportunityEmailNotes(communications, 7).map(({ id }) => id),
    [2, 1],
  );
  assert.deepEqual(
    communications.map(({ id }) => id),
    [1, 2, 3, 4, 5, 6],
  );
});
