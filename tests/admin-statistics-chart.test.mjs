import assert from "node:assert/strict";
import test from "node:test";
import { StatisticsGranularity, StatisticsGroupBy } from "need4deed-sdk";
import { loadModule } from "./helpers/load-module.mjs";

const { buildChartData } = loadModule("src/components/Dashboard/Admin/Statistics/helpers.ts");

const groups = Array.from({ length: 10 }, (_, index) => ({
  key: String(index + 1),
  title: { en: `NGO ${index + 1}`, de: `NGO ${index + 1}` },
}));
const statistics = {
  metric: "owned-volunteers",
  granularity: StatisticsGranularity.YEAR,
  groupBy: StatisticsGroupBy.AGENT,
  allowedGroupBy: [StatisticsGroupBy.NONE, StatisticsGroupBy.AGENT],
  groups,
  periods: [
    {
      period: "2026",
      start: new Date("2026-01-01"),
      counts: Object.fromEntries(groups.map(({ key }) => [key, Number(key)])),
      total: 55,
    },
  ],
};

test("the chart folds the smaller groups into Other", () => {
  const { series } = buildChartData(statistics, "en", "Other");
  assert.equal(series.at(-1).label, "Other");
  assert.ok(series.length < groups.length);
});

test("the table build keeps every group", () => {
  const { series, rows } = buildChartData(statistics, "en", "Other", Infinity);
  assert.equal(series.length, groups.length);
  assert.equal(rows[0].values["1"], 1);
  assert.ok(series.every(({ color }) => Boolean(color)));
});
