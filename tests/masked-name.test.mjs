import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { isMaskedName } = loadModule("src/utils/masked-name.ts");

test("isMaskedName recognises names the be masked", () => {
  assert.equal(isMaskedName("q***"), true);
  assert.equal(isMaskedName("a*** z***"), true);
});

test("isMaskedName leaves real and empty names alone", () => {
  assert.equal(isMaskedName("Anna Schmidt"), false);
  assert.equal(isMaskedName("Anna z***"), false);
  assert.equal(isMaskedName(""), false);
  assert.equal(isMaskedName(undefined), false);
});
