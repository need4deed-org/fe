import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { matchOperators, canonicalOperator, isOperatorNotFound } = loadModule("src/utils/match-operators.ts");

const titles = ["Arbeiterwohlfahrt Berlin", "Caritas", "Diakonie"];

test("matchOperators matches a substring from three letters, ignoring case and spaces", () => {
  assert.deepEqual(matchOperators(titles, " wohl "), ["Arbeiterwohlfahrt Berlin"]);
  assert.deepEqual(matchOperators(titles, "CAR"), ["Caritas"]);
  assert.deepEqual(matchOperators(titles, "ca"), []);
});

test("canonicalOperator accepts the exact title regardless of case and spaces", () => {
  assert.equal(canonicalOperator(titles, " caritas "), "Caritas");
  assert.equal(canonicalOperator(titles, "Cari"), undefined);
  assert.equal(canonicalOperator(titles, ""), undefined);
});

test("isOperatorNotFound only says so once the list has loaded and 3+ letters match nothing", () => {
  assert.equal(isOperatorNotFound(titles, "lfg"), true);
  assert.equal(isOperatorNotFound(titles, "car"), false);
  assert.equal(isOperatorNotFound(titles, "lf"), false);
  assert.equal(isOperatorNotFound([], "lfg"), false);
});
