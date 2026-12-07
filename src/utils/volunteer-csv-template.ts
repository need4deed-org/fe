import {
  ByDay,
  DocumentStatusType,
  joinCsvList,
  joinCsvPair,
  Lang,
  LangProficiency,
  Occasionally,
  OccasionalType,
  OpportunityType,
  OpportunityVolunteerStatusType,
  TimeSlot,
  VOLUNTEER_CSV_COLUMNS,
  VOLUNTEER_EXPORT_CSV_HEADERS,
  VolunteerCsvColumn,
} from "need4deed-sdk";

import { TEMPLATE_EXAMPLE_EMAIL } from "./parseVolunteerCsv";

const MAX_TEMPLATE_OPPORTUNITIES = 10;

export type VolunteerTemplateOptions = {
  languages: string[];
  activities: string[];
  skills: string[];
  districts: string[];
  opportunities: string[];
};

const EXAMPLE: Record<Lang, Partial<Record<VolunteerCsvColumn, string>>> = {
  [Lang.DE]: {
    firstName: "Max",
    lastName: "Mustermann",
    email: TEMPLATE_EXAMPLE_EMAIL,
    phone: "+49 30 1234567",
    postcode: "10115",
    infoAbout: "Ich helfe gern bei Hausaufgaben.",
    infoExperience: "Zwei Jahre Nachhilfe",
  },
  [Lang.EN]: {
    firstName: "Max",
    lastName: "Mustermann",
    email: TEMPLATE_EXAMPLE_EMAIL,
    phone: "+49 30 1234567",
    postcode: "10115",
    infoAbout: "I like helping with homework.",
    infoExperience: "Two years of tutoring",
  },
};

export function volunteerTemplateRows(lang: Lang, options: VolunteerTemplateOptions): string[][] {
  const [firstLanguage, secondLanguage] = options.languages;
  const example: Partial<Record<VolunteerCsvColumn, string>> = {
    ...EXAMPLE[lang],
    languages: joinCsvList(
      [
        firstLanguage && joinCsvPair(firstLanguage, LangProficiency.NATIVE),
        secondLanguage && joinCsvPair(secondLanguage, LangProficiency.FLUENT),
      ].filter((item): item is string => Boolean(item)),
    ),
    activities: joinCsvList(options.activities.slice(0, 2)),
    skills: joinCsvList(options.skills.slice(0, 1)),
    districts: joinCsvList(options.districts.slice(0, 1)),
    availability: joinCsvList([
      joinCsvPair(ByDay.MO, TimeSlot.morning),
      joinCsvPair(Occasionally.OCCASIONALLY, OccasionalType.WEEKENDS),
    ]),
    statusTypes: OpportunityType.REGULAR,
    goodConductCertificate: DocumentStatusType.UNDEFINED,
    measlesVaccination: DocumentStatusType.UNDEFINED,
    opportunities: joinCsvList(
      options.opportunities
        .slice(0, MAX_TEMPLATE_OPPORTUNITIES)
        .map((title) => joinCsvPair(title, OpportunityVolunteerStatusType.MATCHED)),
    ),
  };
  return [
    VOLUNTEER_CSV_COLUMNS.map((column) => VOLUNTEER_EXPORT_CSV_HEADERS[lang][column]),
    VOLUNTEER_CSV_COLUMNS.map((column) => example[column] ?? ""),
  ];
}
