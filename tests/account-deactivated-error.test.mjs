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

const { getLocalizedErrorMessage } = loadModule("src/utils/apiErrors.ts");
const { LOGIN_ERROR_KEYS } = loadModule("src/config/constants.ts");

const KEY = "message.apiErrors.accountDeactivated";
const axiosError = (status, data) => ({ isAxiosError: true, response: { status, data } });

test("AccountDeactivatedError shows the deactivated-account message", () => {
  const message = getLocalizedErrorMessage(
    axiosError(409, { error: "AccountDeactivatedError", message: "This account has been deactivated." }),
    (key) => key,
  );
  assert.equal(message, KEY);
});

test("a 409 on login shows the deactivated-account message", () => {
  assert.equal(LOGIN_ERROR_KEYS[409], KEY);
});

test("the deactivated-account message exists in en and de", () => {
  for (const lng of ["en", "de"]) {
    assert.equal(typeof lookup(translations(lng), KEY), "string", lng);
  }
});
