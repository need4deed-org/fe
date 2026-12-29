import assert from "node:assert/strict";
import test from "node:test";
import sdk from "need4deed-sdk";
import { loadModule } from "./helpers/load-module.mjs";

const { LangPurpose } = sdk;
const { prefillLanguages } = loadModule("src/components/Dashboard/common/CardsFilter/matchingPrefill.ts");

const languages = [
  { id: 1, title: "German", purpose: LangPurpose.GENERAL },
  { id: 2, title: "Arabic", purpose: LangPurpose.RECIPIENT },
  { id: 3, title: "Farsi/Dari", purpose: LangPurpose.TRANSLATION },
  { id: 4, title: "English" },
];

const ids = (list) => list.map(({ id }) => id);

test("keeps main and residents' languages for a non-accompanying opportunity", () => {
  assert.deepEqual(ids(prefillLanguages(languages, false)), [1, 2, 3, 4]);
});

test("keeps only residents' languages for an accompanying opportunity", () => {
  assert.deepEqual(ids(prefillLanguages(languages, true)), [2, 3]);
});
