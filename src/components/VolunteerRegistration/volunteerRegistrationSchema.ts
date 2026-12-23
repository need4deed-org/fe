import { TFunction } from "i18next";
import { z } from "zod";

import { Availability, TypePLZ } from "@/components/forms/types";
import { isTimeSlotSelected, isValidPLZ } from "@/components/forms/utils";
import { LanguageObject } from "@/types";
import { DefaultVolunteerRegistrationData } from "./types";

export const createVolunteerRegistrationSchema = (t: TFunction) => {
  const required = t("form.error.required");

  return z.object({
    addressPostcode: z
      .string()
      .min(1, required)
      .refine((value) => isValidPLZ(value, TypePLZ.GERMANY), t("form.error.postcodeGermany")),
    locations: z.array(z.number()).min(1, required),
    languages: z
      .custom<LanguageObject[]>()
      .refine(
        (languages) => languages.length > 0 && languages.every(({ language }) => !!language),
        t("form.error.language"),
      )
      .refine((languages) => languages.every(({ level }) => !!level), t("form.error.languageLevel"))
      .refine(
        (languages) => new Set(languages.map(({ language }) => language)).size === languages.length,
        t("form.becomeVolunteer.fields.languages.singleLevelError"),
      ),
    availability: z.custom<Availability>().refine(isTimeSlotSelected, required),
    activities: z.array(z.number()).min(1, required),
    skills: z.array(z.number()),
    leadFrom: z.array(z.number()),
    goodConductCertificate: z.custom<boolean | undefined>().refine((value) => value !== undefined, required),
    measlesVaccination: z.custom<boolean | undefined>().refine((value) => value !== undefined, required),
    comments: z.string(),
  }) satisfies z.ZodType<DefaultVolunteerRegistrationData>;
};

export const STEP_FIELDS: Record<number, (keyof DefaultVolunteerRegistrationData)[]> = {
  1: ["addressPostcode", "locations", "languages"],
  2: ["availability", "activities", "skills"],
  3: ["goodConductCertificate", "measlesVaccination", "leadFrom", "comments"],
};
