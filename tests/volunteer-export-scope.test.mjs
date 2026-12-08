import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { volunteerExportScope, volunteerExportCriteria } = loadModule("src/utils/volunteer-export-scope.ts");
const { exportAgentIds } = loadModule("src/utils/agent-options.ts");

const titleOf = (id) => `NGO ${id}`;
const scopeOf = (projectId, agentIds, traegerId) =>
  volunteerExportScope(exportAgentIds(projectId, agentIds, traegerId), projectId, traegerId, titleOf);

test("volunteerExportScope names the picked NGO", () => {
  assert.deepEqual(scopeOf(2, [1, 2], 9), { kind: "agent", title: "NGO 2" });
});

test("volunteerExportScope covers the whole Träger when no NGO is picked", () => {
  assert.deepEqual(scopeOf(undefined, [1, 2], 9), { kind: "traeger" });
});

test("volunteerExportScope names the only NGO", () => {
  assert.deepEqual(scopeOf(undefined, [4], undefined), { kind: "agent", title: "NGO 4" });
});

test("volunteerExportScope exports one file per NGO without a shared Träger", () => {
  assert.deepEqual(scopeOf(undefined, [1, 2, 3], undefined), { kind: "perAgent", count: 3 });
});

test("volunteerExportCriteria lists the opportunity, search and grouped filters", () => {
  assert.deepEqual(
    volunteerExportCriteria({
      filters: [{ label: "English" }, { label: "Mon", group: "Days" }, { label: "" }],
      search: "  anna ",
      opportunity: "Homework help",
    }),
    [
      { key: "opportunity", value: "Homework help" },
      { key: "search", value: "anna" },
      { key: "filter", value: "English" },
      { key: "filter", value: "Days: Mon" },
    ],
  );
});

test("volunteerExportCriteria is empty without filters or search", () => {
  assert.deepEqual(volunteerExportCriteria({ filters: [], search: "  " }), []);
});
