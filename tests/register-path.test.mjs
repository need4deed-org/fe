import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { registerPath } = loadModule("src/components/AgentRegistration/helpers.ts");

test("registerPath adds the token when there is one", () => {
  assert.equal(registerPath("/api/agent/register", "a b"), "/api/agent/register?token=a%20b");
});

test("registerPath leaves the token out for a signed-in user", () => {
  assert.equal(registerPath("/api/agent/register/status", null), "/api/agent/register/status");
});

test("registerPath keeps extra params with and without a token", () => {
  assert.equal(registerPath("/s", "t", "street=x"), "/s?token=t&street=x");
  assert.equal(registerPath("/s", null, "street=x"), "/s?street=x");
});
