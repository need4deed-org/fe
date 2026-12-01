import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { ngoLinkStatuses } = loadModule("src/utils/ngo-link-statuses.ts");

test("ngoLinkStatuses offers matched and active on the volunteer's own NGO's opportunity", () => {
  assert.deepEqual(ngoLinkStatuses(5, 5), ["opp-pending", "opp-matched", "opp-active"]);
});

test("ngoLinkStatuses keeps a plain suggestion for other NGOs' opportunities", () => {
  assert.deepEqual(ngoLinkStatuses(6, 5), ["opp-pending"]);
  assert.deepEqual(ngoLinkStatuses(undefined, 5), ["opp-pending"]);
  assert.deepEqual(ngoLinkStatuses(null, null), ["opp-pending"]);
});
