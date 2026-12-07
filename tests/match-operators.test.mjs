import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { matchOperators, hasOperatorQuery } = loadModule("src/utils/match-operators.ts");

const titles = ["Arbeiterwohlfahrt Berlin", "Caritas", "Diakonie"];

test("matchOperators matches a substring from three letters, ignoring case and spaces", () => {
  assert.deepEqual(matchOperators(titles, " wohl "), ["Arbeiterwohlfahrt Berlin"]);
  assert.deepEqual(matchOperators(titles, "CAR"), ["Caritas"]);
});

test("matchOperators lists nothing below three letters or without a match", () => {
  assert.deepEqual(matchOperators(titles, "ca"), []);
  assert.deepEqual(matchOperators(titles, "lfg"), []);
  assert.deepEqual(matchOperators(titles, undefined), []);
});

test("hasOperatorQuery tells when a search was made", () => {
  assert.equal(hasOperatorQuery("lfg"), true);
  assert.equal(hasOperatorQuery(" lf "), false);
});
