import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const component = readFileSync(
  new URL("../src/components/Dashboard/Profile/DeleteOwnAccount/DeleteOwnAccount.tsx", import.meta.url),
  "utf8",
);
const keyPattern = /"dashboard\.profile\.deleteAccount\.(\w+)"/g;
const keys = new Set([...component.matchAll(keyPattern)].map(([, key]) => key));

const confirmationDetails = {
  en: [/name, email and phone/, /NGO and volunteer logins.*both will close/, /can’t be undone/],
  de: [
    /Namen, Deine E-Mail-Adresse und Deine Telefonnummer/,
    /NGO-Zugang und Dein Freiwilligenzugang.*schließen wir beide/,
    /Löschung ist endgültig/,
  ],
};

for (const [language, details] of Object.entries(confirmationDetails)) {
  const { dashboard } = JSON.parse(
    readFileSync(new URL(`../public/locales/${language}/translations.json`, import.meta.url), "utf8"),
  );
  const texts = dashboard.profile.deleteAccount;

  test(`DeleteOwnAccount has a translation for every text in ${language}`, () => {
    assert.ok(keys.has("message"));
    for (const key of keys) {
      assert.match(texts[key], /\S/, key);
    }
  });

  test(`DeleteOwnAccount explains erasure, linked logins and finality in ${language}`, () => {
    for (const detail of details) {
      assert.match(texts.message, detail);
    }
  });
}
