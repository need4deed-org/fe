import assert from "node:assert/strict";
import test from "node:test";
import { AGENT_STATISTICS_CSV_COLUMNS, OpportunityStatusType } from "need4deed-sdk";
import { loadModule } from "./helpers/load-module.mjs";

const { statisticsTarget, toAgentStatisticsRange, buildMonthlyChart, MONTHLY_NUMBERS, OPPORTUNITY_STATUS_ORDER } =
  loadModule("src/components/Dashboard/NgoStatistics/helpers.ts");

test("a picked project is the path NGO and narrows the scope", () => {
  assert.deepEqual(statisticsTarget(7, [3, 7]), { agentId: 7, scope: { agentId: 7 } });
});

test("without a project the first NGO is asked, leaving its Träger scope open", () => {
  assert.deepEqual(statisticsTarget(undefined, [3, 7]), { agentId: 3, scope: {} });
  assert.deepEqual(statisticsTarget(undefined, []), { agentId: undefined, scope: {} });
});

test("the pickers become whole months, to exclusive", () => {
  assert.deepEqual(toAgentStatisticsRange(new Date(2025, 0, 15), new Date(2025, 2, 3)), {
    from: "2025-01-01",
    to: "2025-04-01",
  });
  assert.deepEqual(toAgentStatisticsRange(), {});
  assert.deepEqual(toAgentStatisticsRange(new Date(2025, 0, 15)), { from: "2025-01-01" });
});

test("every monthly number from the contract can be charted", () => {
  assert.deepEqual(
    MONTHLY_NUMBERS,
    AGENT_STATISTICS_CSV_COLUMNS.filter((column) => column !== "month"),
  );
  assert.deepEqual([...OPPORTUNITY_STATUS_ORDER].sort(), Object.values(OpportunityStatusType).sort());
});

test("the chart has a row per month for the picked number", () => {
  const months = [
    {
      month: "2025-01",
      newOpportunities: 2,
      newMatches: 1,
      hoursLogged: 1.5,
      volunteersWithHours: 1,
      newOwnVolunteers: 0,
    },
    {
      month: "2025-02",
      newOpportunities: 0,
      newMatches: 0,
      hoursLogged: 0,
      volunteersWithHours: 0,
      newOwnVolunteers: 0,
    },
  ];
  const chart = buildMonthlyChart({ months }, "hoursLogged", "en", "Hours");
  assert.deepEqual(
    chart.series.map(({ key, label }) => [key, label]),
    [["hoursLogged", "Hours"]],
  );
  assert.deepEqual(
    chart.rows.map(({ period, total, values }) => [period, total, values.hoursLogged]),
    [
      ["2025-01", 1.5, 1.5],
      ["2025-02", 0, 0],
    ],
  );
  assert.equal(chart.rows[0].label, "Jan 2025");
  assert.equal(chart.isEmpty, false);
  assert.equal(buildMonthlyChart({ months }, "newOwnVolunteers", "en", "Own").isEmpty, true);
});
