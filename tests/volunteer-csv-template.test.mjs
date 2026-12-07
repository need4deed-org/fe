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

test("the template parses back into a full row with the NGO's opportunities", () => {
  const result = parseVolunteerCsv(toCsvText(volunteerTemplateRows("en", options)));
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
});
