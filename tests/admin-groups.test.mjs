import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { UserRole } from "need4deed-sdk";
import { loadModule } from "./helpers/load-module.mjs";

const packageRequire = createRequire(import.meta.url);
const { NextRequest } = packageRequire("next/server");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const translations = (lng) =>
  JSON.parse(fs.readFileSync(path.join(root, "public/locales", lng, "translations.json"), "utf8"));
const lookup = (dict, key) => key.split(".").reduce((node, part) => node?.[part], dict);

const {
  GROUP_TITLE_MAX_LENGTH,
  isValidGroupTitle,
  getGroupScope,
  getUsedScopeIds,
  sortOrganizations,
  buildCreateGroupPayload,
  getCreateGroupErrorKey,
} = loadModule("src/components/Dashboard/Admin/Groups/helpers.ts");

const { ROUTES } = loadModule("src/constants/routes.ts");

const iconProxy = new Proxy({}, { get: () => () => null });

const { useAppNavigation } = loadModule("src/hooks/useAppNavigation.ts", {
  react: { useMemo: (fn) => fn() },
  "@phosphor-icons/react": iconProxy,
  "@/components/navigation/AppNavigation/Sidebar/Navigation/NotificationBadge": { NotificationBadge: () => null },
  "./useLogout": { useLogout: () => ({ mutate: () => {} }) },
});

const { middleware } = loadModule("src/middleware.ts");

const makeJwt = (payload) => {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${body}.sig`;
};

const makeRequest = (pathname, role) => {
  const headers = role ? { cookie: `refresh=${makeJwt({ id: 1, role })}` } : {};
  return new NextRequest(`https://app.need4deed.org${pathname}`, { headers });
};

test("isValidGroupTitle rejects blank or overly long titles", () => {
  assert.equal(isValidGroupTitle(""), false);
  assert.equal(isValidGroupTitle("   "), false);
  assert.equal(isValidGroupTitle("Caritas Berlin"), true);
  assert.equal(isValidGroupTitle("a".repeat(GROUP_TITLE_MAX_LENGTH)), true);
  assert.equal(isValidGroupTitle("a".repeat(GROUP_TITLE_MAX_LENGTH + 1)), false);
  assert.equal(isValidGroupTitle(`  ${"a".repeat(GROUP_TITLE_MAX_LENGTH)}  `), true);
});

test("getGroupScope identifies organization and agent groups", () => {
  const orgGroup = {
    id: 1,
    title: "Caritas Group",
    organizationId: 10,
    organizationTitle: "Caritas",
    agentId: null,
    agentTitle: null,
    counts: { volunteers: 4, opportunities: 2, accounts: 1 },
    createdAt: new Date(),
  };
  const agentGroup = {
    id: 2,
    title: "Haus Nord Group",
    organizationId: null,
    organizationTitle: null,
    agentId: 20,
    agentTitle: "Haus Nord",
    counts: { volunteers: 0, opportunities: 3, accounts: 2 },
    createdAt: new Date(),
  };

  assert.deepEqual(getGroupScope(orgGroup), { kind: "organization", targetId: 10, targetTitle: "Caritas" });
  assert.deepEqual(getGroupScope(agentGroup), { kind: "agent", targetId: 20, targetTitle: "Haus Nord" });
});

test("getUsedScopeIds splits existing organization and agent IDs", () => {
  const used = getUsedScopeIds([
    {
      id: 1,
      title: "G1",
      organizationId: 5,
      organizationTitle: "Org 5",
      agentId: null,
      agentTitle: null,
      counts: { volunteers: 0, opportunities: 0, accounts: 0 },
      createdAt: new Date(),
    },
    {
      id: 2,
      title: "G2",
      organizationId: null,
      organizationTitle: null,
      agentId: 9,
      agentTitle: "Agent 9",
      counts: { volunteers: 0, opportunities: 0, accounts: 0 },
      createdAt: new Date(),
    },
  ]);

  assert.deepEqual([...used.organizationIds], [5]);
  assert.deepEqual([...used.agentIds], [9]);
});

test("sortOrganizations sorts alphabetically without mutating the input", () => {
  const input = [
    { id: 1, title: "Zentrum" },
    { id: 2, title: "Ärzte" },
    { id: 3, title: "AWO" },
  ];
  const sorted = sortOrganizations(input, "de");

  assert.deepEqual(
    sorted.map((org) => org.title),
    ["Ärzte", "AWO", "Zentrum"],
  );
  assert.equal(input[0].title, "Zentrum");
});

test("buildCreateGroupPayload builds mutually exclusive scope payloads and validates input", () => {
  assert.deepEqual(buildCreateGroupPayload("organization", 7, "  Caritas  "), {
    title: "Caritas",
    organizationId: 7,
  });
  assert.deepEqual(buildCreateGroupPayload("agent", 12, "Haus Süd"), {
    title: "Haus Süd",
    agentId: 12,
  });
  assert.equal(buildCreateGroupPayload("organization", undefined, "Caritas"), null);
  assert.equal(buildCreateGroupPayload("agent", 12, "   "), null);
  assert.equal(buildCreateGroupPayload("agent", 12, "x".repeat(GROUP_TITLE_MAX_LENGTH + 1)), null);
});

test("getCreateGroupErrorKey maps backend 409 conflicts and orphanage 400 errors", () => {
  const axiosError = (status, message) => ({ isAxiosError: true, response: { status, data: { message } } });

  assert.equal(
    getCreateGroupErrorKey(axiosError(409, "Organization (id:5) already has a group.")),
    "dashboard.admin.groups.errors.organizationHasGroup",
  );
  assert.equal(
    getCreateGroupErrorKey(axiosError(409, "One or more agents in organization (id:5) already belong to a group.")),
    "dashboard.admin.groups.errors.organizationAgentHasGroup",
  );
  assert.equal(
    getCreateGroupErrorKey(axiosError(409, "Agent (id:3) already has a group.")),
    "dashboard.admin.groups.errors.agentHasGroup",
  );
  assert.equal(
    getCreateGroupErrorKey(axiosError(409, "Agent (id:3) already belongs to an organization group.")),
    "dashboard.admin.groups.errors.agentInOrganizationGroup",
  );
  assert.equal(
    getCreateGroupErrorKey(axiosError(409, "A group for this scope already exists.")),
    "dashboard.admin.groups.errors.conflict",
  );
  assert.equal(
    getCreateGroupErrorKey(axiosError(400, "The need4deed orphanage agent cannot be a group.")),
    "dashboard.admin.groups.errors.orphanageAgent",
  );
  assert.equal(getCreateGroupErrorKey(axiosError(500, "Internal error")), undefined);
  assert.equal(getCreateGroupErrorKey(new Error("boom")), undefined);
});

test("useAppNavigation places Groups next to Accounts and shows it only to admins", () => {
  const routesFor = (role) =>
    useAppNavigation({ t: (k) => k, language: "en", user: { role } }).main.map(({ route }) => route);

  const adminRoutes = routesFor(UserRole.ADMIN);
  const accountsIndex = adminRoutes.indexOf(ROUTES.accounts("en"));
  const groupsIndex = adminRoutes.indexOf(ROUTES.groups("en"));
  assert.ok(accountsIndex >= 0);
  assert.equal(groupsIndex, accountsIndex + 1);

  for (const role of [UserRole.COORDINATOR, UserRole.AGENT, UserRole.VOLUNTEER]) {
    assert.equal(routesFor(role).includes(ROUTES.groups("en")), false, `unexpected for ${role}`);
  }
});

test("middleware restricts /groups to ADMIN only", () => {
  const adminRes = middleware(makeRequest("/en/groups", UserRole.ADMIN));
  assert.equal(adminRes.status, 200);
  assert.equal(adminRes.headers.get("location"), null);

  const coordRes = middleware(makeRequest("/en/groups", UserRole.COORDINATOR));
  assert.equal(coordRes.headers.get("location"), "https://app.need4deed.org/en/dashboard");

  const agentRes = middleware(makeRequest("/de/groups", UserRole.AGENT));
  assert.equal(agentRes.headers.get("location"), "https://app.need4deed.org/de/dashboard");

  const volunteerRes = middleware(makeRequest("/en/groups", UserRole.VOLUNTEER));
  assert.equal(volunteerRes.headers.get("location"), "https://app.need4deed.org/en/dashboard");

  const anonRes = middleware(makeRequest("/en/groups"));
  assert.equal(anonRes.headers.get("location"), "https://app.need4deed.org/en/login");

  const unprefixedCoordRes = middleware(makeRequest("/groups", UserRole.COORDINATOR));
  assert.equal(unprefixedCoordRes.headers.get("location"), "https://app.need4deed.org/en/dashboard");
});

const collectLeafKeys = (obj, prefix = "") => {
  const keys = [];
  for (const [key, value] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      keys.push(...collectLeafKeys(value, next));
    } else {
      keys.push(next);
    }
  }
  return keys;
};

test("all admin groups translation keys exist in en and de and removeMessage warns about data erasure", () => {
  const en = translations("en");
  const de = translations("de");

  assert.equal(typeof lookup(en, "dashboard.home.sidebar.groups"), "string");
  assert.equal(typeof lookup(de, "dashboard.home.sidebar.groups"), "string");

  const enKeys = collectLeafKeys(lookup(en, "dashboard.admin.groups"), "dashboard.admin.groups").sort();
  const deKeys = collectLeafKeys(lookup(de, "dashboard.admin.groups"), "dashboard.admin.groups").sort();
  assert.deepEqual(enKeys, deKeys);

  for (const key of enKeys) {
    assert.equal(typeof lookup(en, key), "string", `en: ${key}`);
    assert.equal(typeof lookup(de, key), "string", `de: ${key}`);
  }

  assert.ok(lookup(en, "dashboard.admin.groups.removeTitle").includes("{{title}}"));
  assert.ok(lookup(de, "dashboard.admin.groups.removeTitle").includes("{{title}}"));

  const enRemoveMessage = lookup(en, "dashboard.admin.groups.removeMessage");
  const deRemoveMessage = lookup(de, "dashboard.admin.groups.removeMessage");
  assert.equal(enRemoveMessage.includes("{{title}}"), false);
  assert.match(enRemoveMessage, /personal data.*erased/i);
  assert.equal(deRemoveMessage.includes("{{title}}"), false);
  assert.match(deRemoveMessage, /personenbezogenen Daten.*gelöscht/i);
});
