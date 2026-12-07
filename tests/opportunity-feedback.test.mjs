import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { shouldLoadFeedback, isEdited, feedbackRoleLabelKey } = loadModule(
  "src/components/Dashboard/Profile/sections/OpportunityFeedback/helpers.ts",
);

test("shouldLoadFeedback asks the be for staff, NGO users and volunteers with a match", () => {
  assert.equal(shouldLoadFeedback({ isStaff: true }), true);
  assert.equal(shouldLoadFeedback({ isStaff: false, role: "agent" }), true);
  assert.equal(shouldLoadFeedback({ isStaff: false, role: "volunteer", myMatchStatus: "opp-past" }), true);
  assert.equal(shouldLoadFeedback({ isStaff: false, role: "volunteer", myMatchStatus: null }), false);
  assert.equal(shouldLoadFeedback({ isStaff: false, role: "user" }), false);
});

test("isEdited ignores the save itself and flags later changes", () => {
  assert.equal(isEdited({ createdAt: "2026-12-01T10:00:00Z", updatedAt: "2026-12-01T10:00:00.300Z" }), false);
  assert.equal(isEdited({ createdAt: "2026-12-01T10:00:00Z", updatedAt: "2026-12-05T09:00:00Z" }), true);
});

test("feedbackRoleLabelKey names volunteers, NGOs and need4deed", () => {
  assert.equal(feedbackRoleLabelKey("volunteer"), "dashboard.opportunityFeedback.roles.volunteer");
  assert.equal(feedbackRoleLabelKey("agent"), "dashboard.opportunityFeedback.roles.ngo");
  assert.equal(feedbackRoleLabelKey("coordinator"), "dashboard.opportunityFeedback.roles.need4deed");
});
