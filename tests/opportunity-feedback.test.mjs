import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { canSeeFeedback, feedbackRoleLabelKey } = loadModule(
  "src/components/Dashboard/Profile/sections/OpportunityFeedback/helpers.ts",
);

test("canSeeFeedback: staff and the opportunity's NGO always see the section", () => {
  assert.equal(canSeeFeedback({ isStaff: true, isOpportunityNgo: false }), true);
  assert.equal(canSeeFeedback({ isStaff: false, isOpportunityNgo: true }), true);
});

test("canSeeFeedback: volunteers only with a matched, active or past match", () => {
  const volunteer = { isStaff: false, isOpportunityNgo: false, role: "volunteer" };
  assert.equal(canSeeFeedback({ ...volunteer, myMatchStatus: "opp-matched" }), true);
  assert.equal(canSeeFeedback({ ...volunteer, myMatchStatus: "opp-past" }), true);
  assert.equal(canSeeFeedback({ ...volunteer, myMatchStatus: "opp-pending" }), false);
  assert.equal(canSeeFeedback({ ...volunteer, myMatchStatus: null }), false);
  assert.equal(canSeeFeedback({ isStaff: false, isOpportunityNgo: false, role: "agent" }), false);
});

test("feedbackRoleLabelKey names volunteers, NGOs and need4deed", () => {
  assert.equal(feedbackRoleLabelKey("volunteer"), "dashboard.opportunityFeedback.roles.volunteer");
  assert.equal(feedbackRoleLabelKey("agent"), "dashboard.opportunityFeedback.roles.ngo");
  assert.equal(feedbackRoleLabelKey("coordinator"), "dashboard.opportunityFeedback.roles.need4deed");
});
