import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const packageRequire = createRequire(import.meta.url);
const { NextRequest } = packageRequire("next/server");

const { getAdminRoutes, isPathActive } = loadModule("src/components/Dashboard/Admin/nav-items.ts");
const { ROUTES } = loadModule("src/constants/routes.ts");
const { middleware } = loadModule("src/middleware.ts");

test("admin routes cover the admin pages that live under other sections", () => {
  const adminRoutes = getAdminRoutes("de");
  assert.ok(adminRoutes.includes(ROUTES.domains("de")));
  assert.ok(adminRoutes.includes(ROUTES.ngoVolunteers("de")));
  assert.ok(!adminRoutes.includes(ROUTES.organizations("de")));
});

test("isPathActive matches the route and its subpaths only", () => {
  assert.equal(isPathActive("/en/organizations", "/en/organizations"), true);
  assert.equal(isPathActive("/en/organizations/12", "/en/organizations"), true);
  assert.equal(isPathActive("/en/organizationsx", "/en/organizations"), false);
});

test("middleware forwards the URL language to the root layout", () => {
  const response = middleware(new NextRequest("https://app.need4deed.org/de/about"));
  assert.equal(response.headers.get("x-middleware-request-x-lang"), "de");
});
