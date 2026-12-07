import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { parseVolunteerCsv } = loadModule("src/utils/parseVolunteerCsv.ts");

test("parses comma CSV with headers in any order and case", () => {
  const result = parseVolunteerCsv("Email,First Name,last_name,Postcode,phone\nanna@x.de,Anna,Berg,10115,+49 30 1\n");
  assert.deepEqual(result, {
    status: "ok",
    rows: [{ firstName: "Anna", lastName: "Berg", email: "anna@x.de", postcode: "10115", phone: "+49 30 1" }],
    lines: [2],
    warnings: [[]],
    overLimit: [],
    skippedExample: false,
  });
});

test("parses semicolon CSV with quotes, a BOM and CRLF", () => {
  const result = parseVolunteerCsv('﻿firstName;email;postcode\r\n"Müller; Jo";"jo@x.de";"01067"\r\n');
  assert.deepEqual(result, {
    status: "ok",
    rows: [{ firstName: "Müller; Jo", email: "jo@x.de", postcode: "01067" }],
    lines: [2],
    warnings: [[]],
    overLimit: [],
    skippedExample: false,
  });
});

test("keeps empty required cells as empty strings for the server to flag", () => {
  const result = parseVolunteerCsv("firstName,email,postcode\n,bo@x.de,10115\n");
  assert.equal(result.status, "ok");
  assert.deepEqual(result.rows[0], { firstName: "", email: "bo@x.de", postcode: "10115" });
});

test("reports missing required columns", () => {
  assert.deepEqual(parseVolunteerCsv("firstName,phone\nAnna,1\n"), {
    status: "missing-columns",
    columns: ["email"],
  });
});

test("reports a file without data rows", () => {
  assert.deepEqual(parseVolunteerCsv("firstName,email,postcode\n"), { status: "empty" });
});

test("keeps file line numbers across blank lines and quoted line breaks", () => {
  const result = parseVolunteerCsv('firstName,email,postcode\n\n"Anna\nMarie",anna@x.de,10115\nBo,bo@x.de,10117\n');
  assert.equal(result.status, "ok");
  assert.deepEqual(result.lines, [3, 5]);
  assert.equal(result.rows[0].firstName, "Anna\nMarie");
  assert.equal(result.rows[1].firstName, "Bo");
});

test("detects the delimiter outside quoted header cells", () => {
  const result = parseVolunteerCsv('"first, name";email;postcode\nAnna;a@x.de;10115\n');
  assert.equal(result.status, "missing-columns");
  assert.deepEqual(result.columns, ["firstName"]);
});

test("reports a repeated column", () => {
  assert.deepEqual(parseVolunteerCsv("firstName,email,email,postcode\nA,a@x.de,b@x.de,10115\n"), {
    status: "duplicate-columns",
    columns: ["email"],
  });
});

test("reads an export with German headers, lists, pairs and the formula guard", () => {
  const header =
    "Vorname;Nachname;E-Mail;PLZ;Sprachen;Tätigkeiten;Verfügbarkeit;Art des Engagements;Führungszeugnis;Über mich;Einsätze;Stunden gesamt";
  const line = [
    "Anna",
    "Berg",
    "anna@x.de",
    "10115",
    "Deutsch:native|Englisch:fluent",
    "Nachhilfe|Sport",
    "Monday:08-11|occasionally:weekends",
    "regular",
    "yes",
    "'=SUM(1)",
    "Garten:opp-active|Küche:opp-pending",
    "12",
  ].join(";");
  const result = parseVolunteerCsv(`${header}\n${line}\n`);
  assert.equal(result.status, "ok");
  assert.deepEqual(result.rows[0], {
    firstName: "Anna",
    lastName: "Berg",
    email: "anna@x.de",
    postcode: "10115",
    languages: [
      { title: "Deutsch", proficiency: "native" },
      { title: "Englisch", proficiency: "fluent" },
    ],
    activities: ["Nachhilfe", "Sport"],
    availability: [
      { day: "Monday", daytime: "08-11" },
      { day: "occasionally", daytime: "weekends" },
    ],
    statusTypes: ["regular"],
    goodConductCertificate: "yes",
    infoAbout: "=SUM(1)",
    opportunities: [{ title: "Garten", status: "opp-active" }],
  });
  assert.deepEqual(result.warnings[0], [{ kind: "opportunityStatus", title: "Küche", status: "opp-pending" }]);
});

test("accepts common aliases and comma-separated lists, and ignores unknown columns", () => {
  const result = parseVolunteerCsv(
    'Vorname;Name;Mail;Postleitzahl;Handy;Sprache;Notizen\nBo;Berg;bo@x.de;10117;0151 1;"Deutsch, Arabisch";egal\n',
  );
  assert.equal(result.status, "ok");
  assert.deepEqual(result.rows[0], {
    firstName: "Bo",
    email: "bo@x.de",
    postcode: "10117",
    phone: "0151 1",
    languages: [{ title: "Deutsch" }, { title: "Arabisch" }],
  });
});

test("defaults an opportunity without status to matched and warns about unreadable availability", () => {
  const result = parseVolunteerCsv("firstName,email,opportunities,availability\nAnna,a@x.de,Garten,someday\n");
  assert.equal(result.status, "ok");
  assert.deepEqual(result.rows[0].opportunities, [{ title: "Garten", status: "opp-matched" }]);
  assert.deepEqual(result.warnings[0], [{ kind: "availability", value: "someday" }]);
});

test("keeps a cell that is exactly one known title with a comma in one piece", () => {
  const result = parseVolunteerCsv('firstName,email,activities\nAnna,a@x.de,"Kinderbetreuung, Spielen"\n', {
    activities: ["Kinderbetreuung, Spielen"],
  });
  assert.deepEqual(result.rows[0].activities, ["Kinderbetreuung, Spielen"]);
});

test("reports cells over the server's limits with their line", () => {
  const result = parseVolunteerCsv(`firstName,email,infoAbout\nAnna,a@x.de,${"x".repeat(5001)}\n`);
  assert.deepEqual(result.overLimit, [{ line: 2, column: "infoAbout" }]);
});
