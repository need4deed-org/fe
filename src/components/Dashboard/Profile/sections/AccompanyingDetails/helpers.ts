import { dateFromDateTimeUTCStrings, formatToUtcTime } from "@/utils";
import { ApiOpportunityAccompanyingDetails, VolunteerStateTypeType } from "need4deed-sdk";
import { berlinAppointmentFields, berlinAppointmentInstant, isSameAppointment } from "./appointment-time";
import { AccompanyingDetailsFormData } from "./createAccompanyingDetailsSchema";

type ExtendedAccompanyingDetails = ApiOpportunityAccompanyingDetails & {
  appointmentPostcode?: string;
  refugeeLanguage?: { id: number | string }[];
  appointmentLanguage?: string;
};

export const isAccompanyingType = (volunteerType: VolunteerStateTypeType | undefined): boolean => {
  return (
    volunteerType === VolunteerStateTypeType.ACCOMPANYING ||
    volunteerType === VolunteerStateTypeType.REGULAR_ACCOMPANYING
  );
};

export const formatTimeForDisplay = (time: string | undefined): string => time ?? "";

export const getStoredAppointment = (details?: ApiOpportunityAccompanyingDetails): Date | null =>
  dateFromDateTimeUTCStrings(details?.appointmentDate ?? undefined, details?.appointmentTime ?? undefined);

export const getInitialFormValues = (
  details: ApiOpportunityAccompanyingDetails | undefined,
): AccompanyingDetailsFormData => {
  const ext = details as ExtendedAccompanyingDetails | undefined;

  const instant = getStoredAppointment(details);
  const appointment = instant ? berlinAppointmentFields(instant) : { appointmentDate: null, appointmentTime: "" };

  return {
    appointmentAddress: details?.appointmentAddress || "",
    appointmentPostcode: ext?.appointmentPostcode || "",
    ...appointment,
    refugeeNumber: details?.refugeeNumber || "",
    refugeeName: details?.refugeeName || "",
    refugeeLanguage: ext?.refugeeLanguage?.map((lang: { id: number | string }) => String(lang.id)) ?? [],
    appointmentLanguage:
      (ext?.appointmentLanguage as import("need4deed-sdk").TranslatedIntoType | undefined) ?? undefined,
  };
};

export const buildAccompanyingPayload = (
  values: AccompanyingDetailsFormData,
  current?: AccompanyingDetailsFormData,
) => {
  const { appointmentDate, appointmentTime } = values;
  const appointmentDateTime =
    appointmentDate && appointmentTime && !isSameAppointment(values, current)
      ? berlinAppointmentInstant(appointmentDate, appointmentTime)
      : undefined;

  return {
    appointmentAddress: values.appointmentAddress,
    appointmentPostcode: values.appointmentPostcode || undefined,
    appointmentDate: appointmentDateTime ? appointmentDateTime.toISOString() : undefined,
    appointmentTime: appointmentDateTime ? formatToUtcTime(appointmentDateTime) : undefined,
    refugeeNumber: values.refugeeNumber,
    refugeeName: values.refugeeName,
    refugeeLanguage: (values.refugeeLanguage ?? []).map((id) => ({ id })),
    appointmentLanguage: values.appointmentLanguage || undefined,
  };
};
