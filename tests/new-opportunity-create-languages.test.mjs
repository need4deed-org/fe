import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const apiLanguages = [
  { id: 1, title: "German" },
  { id: 2, title: "Arabic" },
  { id: 3, title: "Farsi" },
];

const { buildCreatePayload } = loadModule("src/components/Dashboard/NewOpportunity/helper.ts", {
  "../Profile/sections/OpportunityDetails/formatters": {
    resolveFormLanguageToOption: (language, options) => options.find((option) => option.title === language),
    languagesToFormValues: () => [],
  },
  "../Profile/sections/VolunteerProfile/availabilityUtils": { apiToFormAvailability: () => [] },
  "@/utils": { formatToLocalTime: () => "" },
});

const details = {
  title: "",
  description: "",
  numberOfVolunteers: "1",
  mainCommunication: [{ language: "German" }],
  residentsSpeak: [{ language: "Arabic" }, { language: "German" }],
  activities: [],
  skills: [],
  availability: [],
};

const build = (volunteerType, accompData = null) =>
  buildCreatePayload(
    { title: "Title", volunteerType, agentId: 1 },
    details,
    accompData,
    apiLanguages,
    [],
    [],
    "en",
    (key) => key,
    1,
  );

test("a regular opportunity sends main communication separately from the residents' languages", () => {
  const payload = build("regular");

  assert.deepEqual(payload.mainLanguageIds, [1]);
  assert.deepEqual(payload.languageIds, [2, 1]);
});

test("an accompanying opportunity sends only the refugee's languages", () => {
  const payload = build("accompanying", { refugeeLanguage: ["3"] });

  assert.deepEqual(payload.mainLanguageIds, []);
  assert.deepEqual(payload.languageIds, [3]);
});

test("an events opportunity with an empty main communication row sends no main language", () => {
  const payload = buildCreatePayload(
    { title: "Title", volunteerType: "events", agentId: 1 },
    { ...details, mainCommunication: [{ id: 1, language: "", level: "" }], residentsSpeak: [{ language: "Arabic" }] },
    null,
    apiLanguages,
    [],
    [],
    "en",
    (key) => key,
    1,
  );

  assert.deepEqual(payload.mainLanguageIds, []);
  assert.deepEqual(payload.languageIds, [2]);
});

test("an accompanying opportunity sends the selected Berlin date and time as an instant", () => {
  const payload = build("accompanying", {
    appointmentDate: new Date(2027, 6, 14),
    appointmentTime: "09:00",
  });

  assert.equal(payload.accomp_datetime, "2027-07-14T07:00:00.000Z");
});
