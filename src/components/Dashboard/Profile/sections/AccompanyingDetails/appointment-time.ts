import { tzOffset, TZDate } from "@date-fns/tz";
import { format, isSameDay } from "date-fns";

const berlinTimeZone = "Europe/Berlin";

type AppointmentFields = {
  appointmentDate?: Date | null;
  appointmentTime?: string;
};

export function berlinAppointmentInstant(date: Date, time: string): Date | undefined {
  const [hours, minutes] = time.split(":").map(Number);
  const wallTime = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes);
  const previousDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() - 1, hours, minutes);

  // Try the later occurrence first, matching the API's interpretation of the repeated autumn hour.
  for (const reference of [wallTime, previousDay]) {
    const offset = tzOffset(berlinTimeZone, new Date(reference));
    const instant = new Date(wallTime - offset * 60_000);
    if (tzOffset(berlinTimeZone, instant) === offset) return instant;
  }
  return undefined;
}

export function berlinAppointmentFields(instant: Date) {
  const berlinDate = new TZDate(instant, berlinTimeZone);
  return {
    appointmentDate: new Date(berlinDate.getFullYear(), berlinDate.getMonth(), berlinDate.getDate()),
    appointmentTime: format(berlinDate, "HH:mm"),
  };
}

export function isSameAppointment(values: AppointmentFields, current?: AppointmentFields): boolean {
  const { appointmentDate, appointmentTime } = values;
  return (
    !!appointmentDate &&
    !!appointmentTime &&
    !!current?.appointmentDate &&
    isSameDay(appointmentDate, current.appointmentDate) &&
    appointmentTime.padStart(5, "0") === current.appointmentTime
  );
}
