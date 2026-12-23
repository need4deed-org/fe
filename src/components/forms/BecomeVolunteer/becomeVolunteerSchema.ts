import { validate as validateEmail } from "email-validator";
import { TFunction } from "i18next";
import { Lang } from "need4deed-sdk";
import { z } from "zod";

import { LanguageObject } from "@/types";
import { Availability, Selected, TypePLZ } from "../types";
import { isTimeSlotSelected, isValidPLZ } from "../utils";
import { VolunteerData } from "./dataStructure";

const hasSelection = (items: Selected[]) => items.some(({ selected }) => selected);

export const createBecomeVolunteerSchema = (t: TFunction) => {
  const required = t("form.error.required");

  return z.object({
    opportunityId: z.string(),
    name: z.string().min(1, required),
    email: z.string().min(1, required).refine(validateEmail, t("form.error.email")),
    phone: z.string().min(1, required),
    postcode: z
      .string()
      .trim()
      .min(1, required)
      .refine((value) => isValidPLZ(value, TypePLZ.GERMANY), t("form.error.postcodeGermany")),
    locations: z.custom<Selected[]>().refine(hasSelection, t("form.error.location")),
    availability: z.custom<Availability>().refine(isTimeSlotSelected, t("form.error.availability")),
    languages: z
      .custom<LanguageObject[]>()
      .refine((languages) => languages.every(({ language }) => !!language), t("form.error.language"))
      .refine((languages) => languages.every(({ level }) => !!level), t("form.error.languageLevel"))
      .refine(
        (languages) => new Set(languages.map(({ language }) => language)).size === languages.length,
        t("form.becomeVolunteer.fields.languages.singleLevelError"),
      ),
    activities: z.custom<Selected[]>().refine(hasSelection, t("form.becomeVolunteer.fields.activities.error")),
    skills: z.custom<Selected[]>(),
    certOfGoodConduct: z.custom<boolean | undefined>().refine((value) => value !== undefined, required),
    certMeaslesVaccination: z.custom<boolean | undefined>().refine((value) => value !== undefined, required),
    leadFrom: z.custom<Selected[]>(),
    comments: z.string(),
    consent: z.custom<boolean | undefined>().refine((value) => !!value, required),
    language: z.custom<Lang>(),
  }) satisfies z.ZodType<VolunteerData>;
};
