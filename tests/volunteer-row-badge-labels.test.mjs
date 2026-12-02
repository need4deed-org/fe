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

const { createVolunteerTypeLabelMap } = loadModule(
  "src/components/Dashboard/Profile/sections/ProfileHeader/common/labelMaps.ts",
);
const { createEngagementLabelMap } = loadModule(
  "src/components/Dashboard/Profile/sections/ProfileHeader/volunteer/constants.ts",
);
const keyOf = (key) => key;

for (const [name, createMap] of [
  ["engagement", createEngagementLabelMap],
  ["volunteer type", createVolunteerTypeLabelMap],
]) {
  test(`every ${name} badge on a volunteer row has an en and de label`, () => {
    for (const lng of ["en", "de"]) {
      const dict = translations(lng);
      for (const [status, key] of Object.entries(createMap(keyOf))) {
        const label = lookup(dict, key);
        assert.equal(typeof label, "string", `${lng}: ${status} -> ${key}`);
        assert.notEqual(label, status, `${lng}: ${status} shows its raw code`);
      }
    }
  });
}
