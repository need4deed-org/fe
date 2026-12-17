import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { VolunteerStateEngagementType } from "need4deed-sdk";
import { loadModule } from "./helpers/load-module.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { isActiveFromOnetimer } = loadModule(
  "src/components/Dashboard/Profile/sections/ProfileHeader/common/labelMaps.ts",
);

test("isActiveFromOnetimer is true only when ACTIVE and activeFromOnetimer is true", () => {
  assert.equal(isActiveFromOnetimer(VolunteerStateEngagementType.ACTIVE, true), true);
  assert.equal(isActiveFromOnetimer(VolunteerStateEngagementType.ACTIVE, false), false);
  assert.equal(isActiveFromOnetimer(VolunteerStateEngagementType.ACTIVE, undefined), false);

  for (const status of Object.values(VolunteerStateEngagementType)) {
    if (status === VolunteerStateEngagementType.ACTIVE) continue;
    assert.equal(isActiveFromOnetimer(status, true), false, `expected false for ${status}`);
  }

  assert.equal(isActiveFromOnetimer(undefined, true), false);
});

test("dashboard.volunteers.activeFromOnetimer exists in en and de locales", () => {
  for (const lng of ["en", "de"]) {
    const dict = JSON.parse(fs.readFileSync(path.join(root, "public/locales", lng, "translations.json"), "utf8"));
    const value = dict?.dashboard?.volunteers?.activeFromOnetimer;
    assert.equal(typeof value, "string", `${lng} missing activeFromOnetimer`);
    assert.ok(value.trim().length > 0, `${lng} activeFromOnetimer is empty`);
  }
});
