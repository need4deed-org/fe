import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { accountStatus } = loadModule("src/utils/admin-account.ts");

test("accountStatus tells deactivated accounts from never-verified ones", () => {
  assert.equal(accountStatus({ isActive: true, deactivatedAt: null }), "active");
  assert.equal(accountStatus({ isActive: false, deactivatedAt: "2026-12-01T00:00:00.000Z" }), "inactive");
  assert.equal(accountStatus({ isActive: false, deactivatedAt: null }), "unverified");
  assert.equal(accountStatus({ isActive: false }), "unverified");
});
