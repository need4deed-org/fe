import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { volunteerExportScope, volunteerExportCriteria } = loadModule("src/utils/volunteer-export-scope.ts");

const titleOf = (id) => `NGO ${id}`;

test("volunteerExportScope names the picked NGO", () => {
  assert.deepEqual(volunteerExportScope(2, [1, 2], 9, titleOf), { kind: "agent", title: "NGO 2" });
});

test("volunteerExportScope covers the whole Träger when no NGO is picked", () => {
  assert.deepEqual(volunteerExportScope(undefined, [1, 2], 9, titleOf), { kind: "traeger" });
});

test("volunteerExportScope names the only NGO", () => {
  assert.deepEqual(volunteerExportScope(undefined, [4], undefined, titleOf), { kind: "agent", title: "NGO 4" });
});

test("volunteerExportScope exports one file per NGO without a shared Träger", () => {
  assert.deepEqual(volunteerExportScope(undefined, [1, 2, 3], undefined, titleOf), { kind: "perAgent", count: 3 });
});

test("volunteerExportCriteria lists the opportunity, the trimmed search and the filters", () => {
  assert.deepEqual(
    volunteerExportCriteria({ filterLabels: ["English", ""], search: "  anna ", opportunityTitle: "Homework help" }),
    [
      { key: "opportunity", value: "Homework help" },
      { key: "search", value: "anna" },
      { key: "filter", value: "English" },
    ],
  );
});

test("volunteerExportCriteria is empty without filters or search", () => {
  assert.deepEqual(volunteerExportCriteria({ filterLabels: [], search: "  " }), []);
});
