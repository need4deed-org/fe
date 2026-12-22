import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const emailTexts = (lng) =>
  JSON.parse(fs.readFileSync(path.join(root, "public/locales", lng, "translations.json"), "utf8")).dashboard
    .communicationSection.email;

const usedKeys = [
  "write",
  "sentFrom",
  "subject",
  "text",
  "send",
  "sent",
  "received",
  "open",
  "noSubject",
  "from",
  "to",
  "cc",
  "date",
];

test("every tracker email text exists in en and de, incl. both directions", () => {
  for (const lng of ["en", "de"]) {
    for (const key of usedKeys) {
      assert.equal(typeof emailTexts(lng)[key], "string", `${lng}: ${key}`);
    }
  }
});

test("the German texts address no one with Sie", () => {
  const values = Object.values(emailTexts("de")).join(" ");
  assert.doesNotMatch(values, /\bSie\b|\bIhnen\b/);
});
