import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { formatHours } = loadModule("src/components/Dashboard/Profile/sections/ActivityLog/utils.ts");

test("formatHours uses a decimal comma in German", () => {
  assert.equal(formatHours(2.5, "de"), "2,5");
  assert.equal(formatHours(67, "de"), "67");
});

test("formatHours uses a decimal point in English and keeps two decimals at most", () => {
  assert.equal(formatHours(2.5, "en"), "2.5");
  assert.equal(formatHours(1.333, "en"), "1.33");
});
