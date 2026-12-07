import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { contactSavedToast } = loadModule(
  "src/components/Dashboard/Profile/sections/ContactDetails/agent/utils/contact-saved-toast.ts",
);

const linked = { data: { linkedExistingUser: true, person: { firstName: "Ada", lastName: "Lovelace" } } };

test("contactSavedToast keeps the plain success messages for new or edited contacts", () => {
  assert.deepEqual(contactSavedToast({ data: { linkedExistingUser: false } }, false), {
    kind: "success",
    key: "dashboard.agentProfile.contactDetails.addContact.success",
  });
  assert.equal(contactSavedToast(undefined, true).key, "dashboard.agentProfile.contactDetails.editContact.success");
});

test("contactSavedToast says the contact was linked to an existing account, on add and edit alike", () => {
  const expected = {
    kind: "info",
    key: "dashboard.agentProfile.contactDetails.linkedExistingUser.named",
    params: { name: "Ada Lovelace" },
  };
  assert.deepEqual(contactSavedToast(linked, false), expected);
  assert.deepEqual(contactSavedToast(linked, true), expected);
});

test("contactSavedToast falls back to a message without a name", () => {
  assert.deepEqual(contactSavedToast({ data: { linkedExistingUser: true, person: { firstName: "" } } }, true), {
    kind: "info",
    key: "dashboard.agentProfile.contactDetails.linkedExistingUser.unnamed",
  });
});
