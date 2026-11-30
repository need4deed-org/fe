import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { appreciableOpportunities, canNgoAppreciate } = loadModule(
  "src/components/Dashboard/Profile/sections/Appreciation/utils/ngo-appreciation.ts",
);

const matches = [
  { opportunityId: 1, status: "opp-matched", title: "Tutoring" },
  { opportunityId: "2", status: "opp-past", title: "Garden" },
  { opportunityId: 3, status: "opp-pending", title: "Pending" },
  { opportunityId: 4, status: "opp-active", title: "Elsewhere" },
];

test("appreciableOpportunities keeps the NGO's matched, active and past matches", () => {
  assert.deepEqual(appreciableOpportunities(matches, [1, 2, 3]), [
    { id: 1, title: "Tutoring" },
    { id: 2, title: "Garden" },
  ]);
});

test("canNgoAppreciate allows owned volunteers and volunteers with an appreciable match", () => {
  assert.equal(canNgoAppreciate(true, []), true);
  assert.equal(canNgoAppreciate(false, [{ id: 1, title: "Tutoring" }]), true);
  assert.equal(canNgoAppreciate(false, []), false);
});
