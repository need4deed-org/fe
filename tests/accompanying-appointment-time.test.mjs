import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { TranslatedIntoType } from "need4deed-sdk";
import { loadModule } from "./helpers/load-module.mjs";

const { createAccompanyingDetailsSchema } = loadModule(
  "src/components/Dashboard/Profile/sections/AccompanyingDetails/createAccompanyingDetailsSchema.ts",
);
const { buildAccompanyingPayload, getInitialFormValues } = loadModule(
  "src/components/Dashboard/Profile/sections/AccompanyingDetails/helpers.ts",
);
const validationKey = "dashboard.opportunityProfile.accompanyingDetails.validation";
const t = (key) => key;
const appointmentDate = new Date(2026, 11, 21);
const fields = {
  appointmentAddress: "Example address",
  appointmentPostcode: "10115",
  appointmentDate,
  appointmentTime: "08:59",
  refugeeName: "Example name",
  appointmentLanguage: Object.values(TranslatedIntoType)[0],
};

const issues = (schema, input) =>
  schema.safeParse(input).error?.issues.map(({ path, message }) => [path[0], message]) ?? [];

for (const required of [true, false]) {
  const schema = createAccompanyingDetailsSchema(t, { required, minAppointmentDate: appointmentDate });
  const form = required ? "required appointment form" : "edit appointment form";

  test(`${form} rejects 08:59 and accepts the corrected time`, () => {
    assert.deepEqual(issues(schema, fields), [["appointmentTime", `${validationKey}.timeTooEarly`]]);
    for (const appointmentTime of ["09:00", "9:00", "14:30"]) {
      assert.equal(schema.safeParse({ ...fields, appointmentTime }).success, true);
    }
  });

  test(`${form} keeps time format and working-day validation`, () => {
    assert.deepEqual(issues(schema, { ...fields, appointmentTime: "25:00" }), [
      ["appointmentTime", `${validationKey}.invalidTimeFormat`],
    ]);
    const result = issues(schema, { ...fields, appointmentDate: new Date(2026, 11, 20) });
    assert.deepEqual(result, [
      ["appointmentDate", `${validationKey}.dateTooSoon`],
      ["appointmentTime", `${validationKey}.timeTooEarly`],
    ]);
  });
}

test("an untouched time stays required on create and optional on edit", () => {
  const create = createAccompanyingDetailsSchema(t, { required: true });
  const edit = createAccompanyingDetailsSchema(t, { required: false });
  assert.deepEqual(issues(create, { appointmentTime: "" }).filter(([field]) => field === "appointmentTime")[0], [
    "appointmentTime",
    `${validationKey}.timeRequired`,
  ]);
  assert.deepEqual(
    issues(create, { appointmentTime: "08:59" }).filter(([field]) => field === "appointmentTime"),
    [["appointmentTime", `${validationKey}.timeTooEarly`]],
  );
  assert.equal(edit.safeParse({ appointmentTime: "" }).success, true);
  assert.equal(edit.safeParse({}).success, true);
});

test("an existing early appointment allows unrelated edits and must meet the rule if rescheduled", () => {
  const schema = createAccompanyingDetailsSchema(t, {
    required: false,
    minAppointmentDate: appointmentDate,
    current: fields,
  });
  assert.equal(schema.safeParse({ ...fields, appointmentAddress: "Updated address" }).success, true);
  const nextDay = new Date(2026, 11, 22);
  for (const input of [
    { ...fields, appointmentDate: nextDay },
    { ...fields, appointmentTime: "08:58" },
  ]) {
    assert.deepEqual(issues(schema, input), [["appointmentTime", `${validationKey}.timeTooEarly`]]);
  }
  assert.equal(schema.safeParse({ ...fields, appointmentDate: nextDay, appointmentTime: "09:00" }).success, true);
});

test("the time error resolves in English and German", () => {
  for (const [locale, message] of [
    ["en", "The appointment can't start before 09:00 Berlin time (CET/CEST)."],
    ["de", "Wähle für den Termin eine Uhrzeit ab 09:00 Uhr Berliner Zeit (MEZ/MESZ)."],
  ]) {
    const translations = JSON.parse(
      readFileSync(new URL(`../public/locales/${locale}/translations.json`, import.meta.url)),
    );
    const translate = (key) => key.split(".").reduce((value, part) => value[part], translations);
    const schema = createAccompanyingDetailsSchema(translate, { required: true });
    assert.deepEqual(issues(schema, fields), [["appointmentTime", message]]);
  }
});

test("staff can enter early appointments on both create and edit", () => {
  for (const required of [true, false]) {
    const schema = createAccompanyingDetailsSchema(t, { required, isStaff: true });
    assert.equal(schema.safeParse(fields).success, true);
    assert.deepEqual(issues(schema, { ...fields, appointmentTime: "25:00" }), [
      ["appointmentTime", `${validationKey}.invalidTimeFormat`],
    ]);
  }
});

test("Berlin appointments round-trip in winter and summer across browser time zones", () => {
  const priorTimeZone = process.env.TZ;
  try {
    for (const tz of ["America/Los_Angeles", "Europe/Berlin", "Asia/Tokyo", "Pacific/Kiritimati"]) {
      process.env.TZ = tz;
      for (const [month, utcHour] of [
        [0, "08"],
        [6, "07"],
      ]) {
        const payload = buildAccompanyingPayload({
          appointmentDate: new Date(2027, month, 14),
          appointmentTime: "09:00",
        });
        const date = `2027-${month === 0 ? "01" : "07"}-14`;
        assert.equal(payload.appointmentDate, `${date}T${utcHour}:00:00.000Z`, tz);
        assert.equal(payload.appointmentTime, `${utcHour}:00`, tz);
        const initial = getInitialFormValues({ appointmentDate: date, appointmentTime: payload.appointmentTime });
        assert.equal(initial.appointmentTime, "09:00", tz);
        assert.equal(initial.appointmentDate.getDate(), 14, tz);
      }
      const repeatedHour = buildAccompanyingPayload({
        appointmentDate: new Date(2026, 9, 25),
        appointmentTime: "02:30",
      });
      assert.equal(repeatedHour.appointmentDate, "2026-10-25T01:30:00.000Z", tz);
    }
  } finally {
    if (priorTimeZone === undefined) delete process.env.TZ;
    else process.env.TZ = priorTimeZone;
  }
});

test("an appointment near UTC midnight displays the correct Berlin date", () => {
  const initial = getInitialFormValues({ appointmentDate: "2027-07-14", appointmentTime: "22:30" });
  assert.equal(initial.appointmentDate.getDate(), 15);
  assert.equal(initial.appointmentTime, "00:30");
});

test("unrelated edits omit the timestamp for existing early appointments, including the repeated autumn hour", () => {
  for (const appointmentTime of ["00:30", "01:30"]) {
    const initial = getInitialFormValues({ appointmentDate: "2026-10-25", appointmentTime });
    assert.equal(initial.appointmentTime, "02:30");
    const payload = buildAccompanyingPayload({ ...initial, appointmentAddress: "Updated address" }, initial);
    assert.equal(payload.appointmentAddress, "Updated address");
    assert.equal(payload.appointmentDate, undefined);
    assert.equal(payload.appointmentTime, undefined);
  }
});

test("the skipped spring hour prompts for another time even for staff", () => {
  const schema = createAccompanyingDetailsSchema(t, { required: true, isStaff: true });
  const input = { ...fields, appointmentDate: new Date(2027, 2, 28), appointmentTime: "02:30" };
  assert.deepEqual(issues(schema, input), [["appointmentTime", `${validationKey}.nonexistentBerlinTime`]]);
  assert.equal(schema.safeParse({ ...input, appointmentTime: "03:30" }).success, true);
});
