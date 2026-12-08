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

const { adminActionErrorKey } = loadModule("src/utils/admin-account.ts");

test("adminActionErrorKey maps the backend guard codes", () => {
  assert.equal(adminActionErrorKey({ code: "self", message: "x" }), "self");
  assert.equal(adminActionErrorKey({ code: "last_admin" }), "lastAdmin");
  assert.equal(adminActionErrorKey({ code: "erased" }), "erased");
  assert.equal(adminActionErrorKey({ code: "role_not_assignable" }), "roleNotAssignable");
});

test("adminActionErrorKey tells the volunteer-profile delete guard apart", () => {
  assert.equal(
    adminActionErrorKey({ code: "not_manageable", message: "This person also has a volunteer profile. Delete …" }),
    "volunteerProfile",
  );
  assert.equal(adminActionErrorKey({ code: "not_manageable", message: "Admins manage …" }), "notManageable");
});

test("adminActionErrorKey maps the verification and deactivation guards", () => {
  assert.equal(adminActionErrorKey({ code: "not_verified", message: "x" }), "notVerified");
  assert.equal(adminActionErrorKey({ code: "deactivated", message: "x" }), "deactivated");
});

test("adminActionErrorKey tells the same-person guard apart from the own account", () => {
  assert.equal(
    adminActionErrorKey({ code: "self", message: "This account belongs to the same person as your own account." }),
    "samePerson",
  );
});

test("adminActionErrorKey leaves unknown errors to the generic handler", () => {
  assert.equal(adminActionErrorKey({ message: "Something else" }), undefined);
  assert.equal(adminActionErrorKey({ code: "unknown_code", message: "x" }), undefined);
  assert.equal(adminActionErrorKey({ code: "constructor", message: "x" }), undefined);
  assert.equal(adminActionErrorKey(undefined), undefined);
  assert.equal(adminActionErrorKey("text"), undefined);
});
