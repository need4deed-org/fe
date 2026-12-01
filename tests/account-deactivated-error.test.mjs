import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { loadModule } from "./helpers/load-module.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const translations = (lng) =>
  JSON.parse(fs.readFileSync(path.join(root, "public/locales", lng, "translations.json"), "utf8"));
const lookup = (dict, key) => key.split(".").reduce((node, part) => node?.[part], dict);

const { getLocalizedErrorMessage, getLoginErrorKey } = loadModule("src/utils/apiErrors.ts");

const KEY = "message.apiErrors.accountDeactivated";
const axiosError = (status, data) => ({ isAxiosError: true, response: { status, data } });

test("AccountDeactivatedError shows the deactivated-account message", () => {
  const message = getLocalizedErrorMessage(
    axiosError(409, { error: "AccountDeactivatedError", message: "This account has been deactivated." }),
    (key) => key,
  );
  assert.equal(message, KEY);
});

test("login shows the deactivated-account message only for AccountDeactivatedError", () => {
  assert.equal(getLoginErrorKey(axiosError(409, { error: "AccountDeactivatedError" })), KEY);
  assert.equal(getLoginErrorKey(axiosError(409, { message: "Conflict" })), undefined);
  assert.equal(
    getLoginErrorKey(axiosError(401, { message: "Bad credentials." })),
    "dashboard.login.errors.wrongCredentials",
  );
});

test("the deactivated-account message names the contact address", () => {
  const message = getLocalizedErrorMessage(
    axiosError(409, { error: "AccountDeactivatedError" }),
    (key, options) => `${key}|${options?.email}`,
  );
  assert.equal(message, `${KEY}|info@need4deed.org`);
});

test("the deactivated-account message exists in en and de with the address", () => {
  for (const lng of ["en", "de"]) {
    assert.match(lookup(translations(lng), KEY), /\{\{email\}\}/, lng);
  }
});
