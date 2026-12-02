import assert from "node:assert/strict";
import { test } from "node:test";
import sdk from "need4deed-sdk";
import { loadModule } from "./helpers/load-module.mjs";

const { QueryParamsKeys } = sdk;
const { ViewMode } = loadModule("src/components/Dashboard/common/types.ts");
const { createViewFilterParams } = loadModule("src/components/Dashboard/common/CardsFilter/helpers.ts");
const { getVisibleSelectionFilterSections } = loadModule(
  "src/components/Dashboard/common/CardsFilter/selectionFilters.ts",
);
const { volunteerFilterConfigs } = loadModule("src/components/Dashboard/Volunteers/Filters/config.ts");
const { opportunityFilterConfigs } = loadModule("src/components/Dashboard/Opportunities/Filters/config.ts");
const { agentFilterConfigs } = loadModule("src/components/Dashboard/Agents/Filters/config.ts");

for (const [name, configs, columnFilters] of [
  ["Volunteers", volunteerFilterConfigs, ["type", QueryParamsKeys.ENGAGEMENT, "district", "language"]],
  ["Opportunities", opportunityFilterConfigs, ["district", "language"]],
  ["NGOs", agentFilterConfigs, ["district"]],
]) {
  test(`${name} column filters appear in the panel only in Cards and Map`, () => {
    const sections = Object.entries(configs).map(([key, config]) => ({ key, config, items: [] }));
    for (const viewMode of [ViewMode.LIST, ViewMode.CARDS, ViewMode.MAP]) {
      const shown = getVisibleSelectionFilterSections(sections, {
        viewMode,
        isAuthorized: true,
        isAgent: false,
        isVolunteer: false,
      }).map(({ key }) => key);
      const expected = Object.keys(configs).filter((key) => viewMode !== ViewMode.LIST || !columnFilters.includes(key));
      assert.deepEqual(shown, expected);
    }
  });
}

test("view switch applies the current search text and preserves other filters", () => {
  const current = new URLSearchParams("view=list&page=3&district=Mitte");
  current.set(QueryParamsKeys.SEARCH, "previous term");

  const next = createViewFilterParams(current, ViewMode.MAP, "new term");
  assert.equal(next.get("view"), ViewMode.MAP);
  assert.equal(next.get(QueryParamsKeys.SEARCH), "new term");
  assert.equal(next.get("district"), "Mitte");
  assert.equal(next.has("page"), false);
  assert.equal(current.get("view"), ViewMode.LIST);
  assert.equal(createViewFilterParams(current, ViewMode.MAP, "").has(QueryParamsKeys.SEARCH), false);
  assert.equal(createViewFilterParams(current, ViewMode.MAP).get(QueryParamsKeys.SEARCH), "previous term");
});

test("taking the current search input cancels its pending navigation", (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  const { Search } = loadModule("src/components/core/common/Search.tsx", {
    "@phosphor-icons/react": { MagnifyingGlassIcon: () => null },
    react: {
      useState: (value) => [value, () => {}],
      useRef: (current) => ({ current }),
      useEffect: () => {},
      useCallback: (callback) => callback,
      useImperativeHandle: (ref, createHandle) => {
        ref.current = createHandle();
      },
    },
  });
  const ref = { current: null };
  const searches = [];
  const search = Search({ ref, onInputChange: (value) => searches.push(value) });
  const { ref: inputRef, onChange } = search.props.children[0].props;

  inputRef.current = { value: "latest term" };
  onChange({ target: inputRef.current });
  assert.equal(ref.current.takeInputValue(), "latest term");
  context.mock.timers.tick(1000);
  assert.deepEqual(searches, []);

  onChange({ target: { value: "next term" } });
  context.mock.timers.tick(500);
  assert.deepEqual(searches, ["next term"]);
});
