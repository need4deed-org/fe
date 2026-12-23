import { TypePLZ } from "@/components/forms/types";
import { isEmptyOrValidPLZ, isValidPLZ } from "@/components/forms/utils";
import { format, isSameDay } from "date-fns";
import {
  appointmentStartsTooEarly,
  berlinToday,
  MIN_APPOINTMENT_WORKING_DAYS,
  TranslatedIntoType,
} from "need4deed-sdk";
import { z } from "zod";

import { berlinAppointmentInstant, isSameAppointment } from "./appointment-time";

const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
const i18nPrefix = "dashboard.opportunityProfile.accompanyingDetails.validation";

type Translate = (key: string, options?: Record<string, unknown>) => string;

const isAppointmentTooSoon = (date: Date | null | undefined, minDate?: Date, currentDate?: Date | null) =>
  !!date && !!minDate && !(currentDate && isSameDay(date, currentDate)) && date < minDate;

type Options = {
  required: boolean;
  isStaff?: boolean;
  minAppointmentDate?: Date;
  current?: { appointmentDate?: Date | null; appointmentTime?: string; appointmentPostcode?: string };
};

export const createAccompanyingDetailsSchema = (
  t: Translate,
  { required, isStaff, minAppointmentDate, current }: Options,
) => {
  const dateTooSoonMessage =
    minAppointmentDate &&
    t(`${i18nPrefix}.dateTooSoon`, {
      days: MIN_APPOINTMENT_WORKING_DAYS,
      date: format(minAppointmentDate, "dd.MM.yyyy"),
    });
  const notTooSoon = (date: Date | null | undefined) =>
    !isAppointmentTooSoon(date, minAppointmentDate, current?.appointmentDate);

  const schema = z.object({
    appointmentAddress: required ? z.string().min(1, t(`${i18nPrefix}.addressRequired`)) : z.string().optional(),
    appointmentPostcode: required
      ? z
          .string()
          .min(1, t(`${i18nPrefix}.postcodeRequired`))
          .refine(isValidPLZ, t("form.error.postcodeBerlin"))
      : z
          .string()
          .optional()
          .refine(
            (code) => isEmptyOrValidPLZ(code, TypePLZ.BERLIN, current?.appointmentPostcode),
            t("form.error.postcodeBerlin"),
          ),
    appointmentDate: required
      ? z.date({ message: t(`${i18nPrefix}.dateRequired`) }).refine(notTooSoon, dateTooSoonMessage)
      : z.date().nullable().optional().refine(notTooSoon, dateTooSoonMessage),
    appointmentTime: required
      ? z
          .string()
          .min(1, t(`${i18nPrefix}.timeRequired`))
          .regex(timeRegex, t(`${i18nPrefix}.invalidTimeFormat`))
      : z
          .string()
          .optional()
          .refine((val) => !val || timeRegex.test(val), {
            message: t(`${i18nPrefix}.invalidTimeFormat`),
          }),
    refugeeNumber: z.string().optional(),
    refugeeName: required ? z.string().min(1, t(`${i18nPrefix}.nameRequired`)) : z.string().optional(),
    refugeeLanguage: z.array(z.string()).optional(),
    appointmentLanguage: required
      ? z.nativeEnum(TranslatedIntoType, { message: t(`${i18nPrefix}.appointmentLanguageRequired`) })
      : z.nativeEnum(TranslatedIntoType).or(z.literal("")).optional(),
  });

  const appointmentFields = z.object({
    appointmentDate: z.date().nullish(),
    appointmentTime: schema.shape.appointmentTime,
  });
  return schema
    .refine(
      ({ appointmentDate, appointmentTime }) => {
        if (!appointmentTime || isSameAppointment({ appointmentDate, appointmentTime }, current)) return true;

        const instant = berlinAppointmentInstant(appointmentDate ?? berlinToday(), appointmentTime);
        return !instant || isStaff || !appointmentStartsTooEarly(instant);
      },
      {
        path: ["appointmentTime"],
        message: t(`${i18nPrefix}.timeTooEarly`),
        when: ({ value }) => appointmentFields.safeParse(value).success,
      },
    )
    .refine(
      ({ appointmentDate, appointmentTime }) =>
        !appointmentDate || !appointmentTime || !!berlinAppointmentInstant(appointmentDate, appointmentTime),
      {
        path: ["appointmentTime"],
        message: t(`${i18nPrefix}.nonexistentBerlinTime`),
        when: ({ value }) => appointmentFields.safeParse(value).success,
      },
    );
};

export type AccompanyingDetailsFormData = z.infer<ReturnType<typeof createAccompanyingDetailsSchema>>;
