import {
  ApiVolunteerImportAvailability,
  ApiVolunteerImportLanguage,
  ApiVolunteerImportOpportunity,
  ApiVolunteerImportRow,
  ByDay,
  csvColumnFromHeader,
  DocumentStatusType,
  fromCsvCell,
  LangProficiency,
  Occasionally,
  OccasionalType,
  OpportunityVolunteerStatusType,
  splitCsvList,
  splitCsvPair,
  TimeSlot,
  VOLUNTEER_CSV_COLUMNS,
  VOLUNTEER_EXPORT_CSV_HEADERS,
  VOLUNTEER_IMPORT_OPPORTUNITY_STATUSES,
  VolunteerCsvColumn,
  VolunteerStateEngagementType,
  VolunteerType,
} from "need4deed-sdk";

export type VolunteerCsvWarning =
  | { kind: "opportunityStatus"; title: string; status: string }
  | { kind: "availability"; value: string };

export type VolunteerCsvKnownTitles = Partial<Record<"languages" | "activities" | "skills" | "districts", string[]>>;

export type VolunteerCsvOverLimit = { line: number; column: VolunteerCsvColumn };

export const TEMPLATE_EXAMPLE_EMAIL = "max.mustermann@example.org";

export type VolunteerCsvResult =
  | {
      status: "ok";
      rows: ApiVolunteerImportRow[];
      lines: number[];
      warnings: VolunteerCsvWarning[][];
      overLimit: VolunteerCsvOverLimit[];
      skippedExample: boolean;
    }
  | { status: "missing-columns"; columns: string[] }
  | { status: "duplicate-columns"; columns: string[] }
  | { status: "empty" };

const REQUIRED: VolunteerCsvColumn[] = ["firstName", "email"];

const normalizeHeader = (header: string) =>
  header
    .replace(/^\uFEFF/, "")
    .toLowerCase()
    .replace(/[\s_-]/g, "");

const ALIASES: Record<string, VolunteerCsvColumn> = {
  givenname: "firstName",
  surname: "lastName",
  familyname: "lastName",
  familienname: "lastName",
  mail: "email",
  emailaddress: "email",
  emailadresse: "email",
  telefonnummer: "phone",
  phonenumber: "phone",
  tel: "phone",
  handy: "phone",
  mobil: "phone",
  mobile: "phone",
  postleitzahl: "postcode",
  zip: "postcode",
  zipcode: "postcode",
  postalcode: "postcode",
  language: "languages",
  sprache: "languages",
  activity: "activities",
  tätigkeit: "activities",
  skill: "skills",
  fähigkeit: "skills",
  district: "districts",
  bezirk: "districts",
  opportunity: "opportunities",
  einsatz: "opportunities",
};

const columnOf = (header: string): VolunteerCsvColumn | undefined =>
  (csvColumnFromHeader(header, VOLUNTEER_EXPORT_CSV_HEADERS, [...VOLUNTEER_CSV_COLUMNS]) as
    | VolunteerCsvColumn
    | undefined) ?? ALIASES[normalizeHeader(header)];

type Record_ = { line: number; cells: string[] };

function headerDelimiter(text: string): string {
  let commas = 0;
  let semicolons = 0;
  let quoted = false;
  for (const char of text) {
    if (char === '"') quoted = !quoted;
    else if (!quoted && (char === "\n" || char === "\r")) break;
    else if (!quoted && char === ",") commas++;
    else if (!quoted && char === ";") semicolons++;
  }
  return semicolons > commas ? ";" : ",";
}

function readRecords(text: string, delimiter: string): Record_[] {
  const records: Record_[] = [];
  let cells: string[] = [];
  let cell = "";
  let quoted = false;
  let line = 1;
  let recordLine = 1;

  const endRecord = () => {
    cells.push(cell.trim());
    if (cells.some((value) => value !== "")) {
      records.push({ line: recordLine, cells });
    }
    cells = [];
    cell = "";
  };

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        if (char === "\n") line++;
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === delimiter) {
      cells.push(cell.trim());
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      endRecord();
      line++;
      recordLine = line;
    } else {
      cell += char;
    }
  }
  endRecord();
  return records;
}

const listOf = (cell: string, commaSeparated = true, known: string[] = []): string[] => {
  if (cell.includes("|") || !commaSeparated) return splitCsvList(cell);
  if (known.some((title) => title.toLowerCase() === cell.toLowerCase())) return [cell];
  return cell
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

type LimitedValue = (row: ApiVolunteerImportRow) => string | string[] | undefined;

const LIMITS: [VolunteerCsvColumn, LimitedValue, { items?: number; length: number }][] = [
  ["languages", (row) => row.languages?.map(({ title }) => title), { items: 50, length: 200 }],
  ["activities", (row) => row.activities, { items: 50, length: 200 }],
  ["skills", (row) => row.skills, { items: 50, length: 200 }],
  ["districts", (row) => row.districts, { items: 50, length: 200 }],
  ["availability", (row) => row.availability?.map(({ day }) => day), { items: 50, length: 50 }],
  ["statusTypes", (row) => row.statusTypes, { items: 10, length: 50 }],
  ["opportunities", (row) => row.opportunities?.map(({ title }) => title), { items: 50, length: 500 }],
  ["statusEngagement", (row) => row.statusEngagement, { length: 50 }],
  ["goodConductCertificate", (row) => row.goodConductCertificate, { length: 50 }],
  ["measlesVaccination", (row) => row.measlesVaccination, { length: 50 }],
  ["infoAbout", (row) => row.infoAbout, { length: 5000 }],
  ["infoExperience", (row) => row.infoExperience, { length: 5000 }],
];

function overLimitColumns(row: ApiVolunteerImportRow): VolunteerCsvColumn[] {
  return LIMITS.filter(([, valueOf, { items, length }]) => {
    const value = valueOf(row);
    if (Array.isArray(value)) {
      return (items !== undefined && value.length > items) || value.some((text) => text.length > length);
    }
    return typeof value === "string" && value.length > length;
  }).map(([column]) => column);
}

const PROFICIENCIES = Object.values(LangProficiency) as string[];
const DAYTIMES = [...Object.values(TimeSlot), ...Object.values(OccasionalType)] as string[];
const DAYS = [...Object.values(ByDay), ...Object.values(Occasionally)] as string[];
const MATCH_STATUSES = Object.values(OpportunityVolunteerStatusType) as string[];
const IMPORTABLE_STATUSES = VOLUNTEER_IMPORT_OPPORTUNITY_STATUSES as readonly string[];

const caseInsensitive = (values: string[], value: string) =>
  values.find((known) => known.toLowerCase() === value.trim().toLowerCase());

function languagesOf(cell: string, known?: string[]): ApiVolunteerImportLanguage[] {
  return listOf(cell, true, known).map((item) => {
    const [title, proficiency] = splitCsvPair(item, PROFICIENCIES);
    return proficiency ? { title, proficiency: proficiency as LangProficiency } : { title };
  });
}

function availabilityOf(cell: string, warnings: VolunteerCsvWarning[]): ApiVolunteerImportAvailability[] {
  return listOf(cell).flatMap((item) => {
    const [day, daytime] = splitCsvPair(item, DAYTIMES);
    const knownDay = caseInsensitive(DAYS, day);
    if (!knownDay || !daytime) {
      warnings.push({ kind: "availability", value: item });
      return [];
    }
    return [{ day: knownDay, daytime } as ApiVolunteerImportAvailability];
  });
}

function opportunitiesOf(cell: string, warnings: VolunteerCsvWarning[]): ApiVolunteerImportOpportunity[] {
  return listOf(cell, false).flatMap((item) => {
    const [title, status = OpportunityVolunteerStatusType.MATCHED] = splitCsvPair(item, MATCH_STATUSES);
    if (!IMPORTABLE_STATUSES.includes(status)) {
      warnings.push({ kind: "opportunityStatus", title, status });
      return [];
    }
    return [{ title, status } as ApiVolunteerImportOpportunity];
  });
}

const engagementOf = (value: string) =>
  (value.startsWith("vol-") ? value : `vol-${value}`) as VolunteerStateEngagementType;

function setCell(
  row: Partial<ApiVolunteerImportRow>,
  column: VolunteerCsvColumn,
  cell: string,
  warnings: VolunteerCsvWarning[],
  known: VolunteerCsvKnownTitles,
): void {
  switch (column) {
    case "languages":
      row.languages = languagesOf(cell, known.languages);
      return;
    case "activities":
    case "skills":
    case "districts":
      row[column] = listOf(cell, true, known[column]);
      return;
    case "availability":
      row.availability = availabilityOf(cell, warnings);
      return;
    case "statusTypes":
      row.statusTypes = listOf(cell).map((type) => type.toLowerCase() as VolunteerType);
      return;
    case "statusEngagement":
      row.statusEngagement = engagementOf(cell.toLowerCase());
      return;
    case "goodConductCertificate":
    case "measlesVaccination":
      row[column] = cell.toLowerCase() as DocumentStatusType;
      return;
    case "opportunities":
      row.opportunities = opportunitiesOf(cell, warnings);
      return;
    default:
      row[column] = cell;
  }
}

export function parseVolunteerCsv(input: string, known: VolunteerCsvKnownTitles = {}): VolunteerCsvResult {
  const text = input.replace(/^\uFEFF/, "");
  const [header, ...data] = readRecords(text, headerDelimiter(text));
  if (!header || data.length === 0) {
    return { status: "empty" };
  }
  const columns = header.cells.map(columnOf);
  const duplicates = columns.filter((column, index) => column && columns.indexOf(column) !== index);
  if (duplicates.length > 0) {
    return { status: "duplicate-columns", columns: Array.from(new Set(duplicates)) as string[] };
  }
  const missing = REQUIRED.filter((column) => !columns.includes(column));
  if (missing.length > 0) {
    return { status: "missing-columns", columns: missing };
  }
  const rows: ApiVolunteerImportRow[] = [];
  const lines: number[] = [];
  const warnings: VolunteerCsvWarning[][] = [];
  const overLimit: VolunteerCsvOverLimit[] = [];
  let skippedExample = false;
  for (const { cells, line } of data) {
    const row: Partial<ApiVolunteerImportRow> = {};
    const rowWarnings: VolunteerCsvWarning[] = [];
    columns.forEach((column, index) => {
      const cell = fromCsvCell(cells[index] ?? "").trim();
      if (column && cell) {
        setCell(row, column, cell, rowWarnings, known);
      }
    });
    const complete = { firstName: "", email: "", ...row } as ApiVolunteerImportRow;
    if (complete.email.trim().toLowerCase() === TEMPLATE_EXAMPLE_EMAIL) {
      skippedExample = true;
      continue;
    }
    overLimitColumns(complete).forEach((column) => overLimit.push({ line, column }));
    rows.push(complete);
    lines.push(line);
    warnings.push(rowWarnings);
  }
  if (rows.length === 0) {
    return { status: "empty" };
  }
  return { status: "ok", rows, lines, warnings, overLimit, skippedExample };
}
