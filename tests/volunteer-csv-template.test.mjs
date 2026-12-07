import assert from "node:assert/strict";
import test from "node:test";
import { VOLUNTEER_CSV_COLUMNS, VOLUNTEER_EXPORT_CSV_HEADERS } from "need4deed-sdk";
import { loadModule } from "./helpers/load-module.mjs";

const { volunteerTemplateRows } = loadModule("src/utils/volunteer-csv-template.ts");
const { toCsvText } = loadModule("src/utils/csv-file.ts");
const { parseVolunteerCsv } = loadModule("src/utils/parseVolunteerCsv.ts");

const options = {
  languages: ["Deutsch", "Arabisch"],
  activities: ["Nachhilfe", "Sport"],
  skills: ["Kochen"],
  districts: ["Mitte"],
  opportunities: ["Garten, Hof", "Küche"],
};

test("the template has every import column in the UI language and one example row", () => {
  const [header, example] = volunteerTemplateRows("de", options);
  assert.deepEqual(
    header,
    VOLUNTEER_CSV_COLUMNS.map((column) => VOLUNTEER_EXPORT_CSV_HEADERS.de[column]),
  );
  assert.equal(example.length, header.length);
});

test("the template's untouched example row is skipped on upload", () => {
  assert.deepEqual(parseVolunteerCsv(toCsvText(volunteerTemplateRows("en", options))), { status: "empty" });
});

test("a filled-in template parses back into a full row with the NGO's opportunities", () => {
  const [header, example] = volunteerTemplateRows("en", options);
  const filled = example.map((cell) => (cell === "max.mustermann@example.org" ? "anna@x.de" : cell));
  const result = parseVolunteerCsv(toCsvText([header, filled]));
  assert.equal(result.status, "ok");
  assert.deepEqual(result.rows[0].opportunities, [
    { title: "Garten, Hof", status: "opp-matched" },
    { title: "Küche", status: "opp-matched" },
  ]);
  assert.deepEqual(result.rows[0].languages, [
    { title: "Deutsch", proficiency: "native" },
    { title: "Arabisch", proficiency: "fluent" },
  ]);
  assert.deepEqual(result.warnings[0], []);
  assert.deepEqual(result.overLimit, []);
});

test("the template lists at most ten opportunities", () => {
  const many = Array.from({ length: 30 }, (_, index) => `Opportunity ${index}`);
  const [header, example] = volunteerTemplateRows("en", { ...options, opportunities: many });
  const cell = example[header.indexOf("Opportunities")];
  assert.equal(cell.split("|").length, 10);
});
