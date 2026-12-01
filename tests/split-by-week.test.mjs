import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { splitByWeek } = loadModule("src/components/Dashboard/Home/coordinator/split-by-week.ts");
const wednesday = new Date(2026, 11, 2, 12);

test("items from Monday on are this week, older ones are earlier, order kept", () => {
  const items = [
    { id: 1, at: new Date(2026, 11, 2, 9) },
    { id: 2, at: new Date(2026, 10, 30, 0, 0) },
    { id: 3, at: new Date(2026, 10, 29, 23, 59).toISOString() },
    { id: 4, at: new Date(2026, 10, 20) },
  ];
  const { thisWeek, earlier } = splitByWeek(items, (item) => item.at, wednesday);
  assert.deepEqual(
    thisWeek.map((item) => item.id),
    [1, 2],
  );
  assert.deepEqual(
    earlier.map((item) => item.id),
    [3, 4],
  );
});
