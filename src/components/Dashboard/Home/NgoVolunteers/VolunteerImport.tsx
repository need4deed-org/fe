"use client";

import { Button } from "@/components/core/button";
import { Table, TableBody, TableCell, TableContainer, TableRow } from "@/components/core/common/Table";
import { Heading4, Paragraph } from "@/components/styled/text";
import { useImportVolunteers } from "@/hooks/useImportVolunteers";
import { apiPathOption } from "@/config/constants";
import { useGetQuery } from "@/hooks/useGetQuery";
import { useGetMultiOpportunityLinked } from "@/hooks/useGetMultiOpportunityLinked";
import { saveFile, toCsvText } from "@/utils/csv-file";
import { parseVolunteerCsv, VolunteerCsvWarning } from "@/utils/parseVolunteerCsv";
import { volunteerTemplateRows } from "@/utils/volunteer-csv-template";
import {
  ApiOpportunityGetList,
  ApiOptionLists,
  VOLUNTEER_EXPORT_CSV_HEADERS,
  ApiVolunteerImportResult,
  ApiVolunteerImportRow,
  Lang,
  VOLUNTEER_IMPORT_MAX_ROWS,
} from "need4deed-sdk";
import { TFunction } from "i18next";
import { ChangeEvent, useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { CompactAction, FileField, FileLabel, Section } from "./styles";
import { OPEN_OPPORTUNITY_STATUSES } from "@/constants/opportunity-statuses";

const i18nPrefix = "dashboard.admin.ngoVolunteers.import";

const ROW_ERROR_KEYS: [RegExp, string][] = [
  [/^firstName is required$/, "firstName"],
  [/^email is not a valid address$/, "email"],
  [/^postcode .* is unknown$/, "postcode"],
  [/^email belongs to a registered account$/, "registered"],
  [/^email belongs to an existing person with another name$/, "otherPerson"],
];

const translateRowError = (error: string, t: TFunction) => {
  const key = ROW_ERROR_KEYS.find(([pattern]) => pattern.test(error))?.[1];
  return key ? t(`${i18nPrefix}.rowErrors.${key}`) : error;
};

type LoadedFile = { rows: ApiVolunteerImportRow[]; lines: number[]; warnings: VolunteerCsvWarning[][] };

const translateWarning = (warning: VolunteerCsvWarning, t: TFunction) =>
  warning.kind === "opportunityStatus"
    ? t(`${i18nPrefix}.warnings.opportunityStatus`, { title: warning.title, status: warning.status })
    : t(`${i18nPrefix}.warnings.availability`, { value: warning.value });

const BACKEND_WARNINGS: [RegExp, string][] = [
  [/^(language|activity|skill|district) "(.+)" is unknown$/, "unknownOption"],
  [/^postcode "(.+)" is unknown$/, "unknownPostcode"],
];

const translateBackendWarning = (warning: string, t: TFunction) => {
  for (const [pattern, key] of BACKEND_WARNINGS) {
    const match = warning.match(pattern);
    if (match) {
      const [, first, second] = match;
      return key === "unknownPostcode"
        ? t(`${i18nPrefix}.warnings.unknownPostcode`, { value: first })
        : t(`${i18nPrefix}.warnings.unknownOption`, { value: second });
    }
  }
  return warning;
};

const optionTitles = (items: { title?: string }[] | undefined | null) =>
  (items ?? []).map(({ title }) => title).filter((title): title is string => Boolean(title));

export function VolunteerImport({
  agentId,
  agentTitle,
  onPendingChange,
}: {
  agentId: number;
  agentTitle?: string;
  onPendingChange?: (isPending: boolean) => void;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === Lang.EN ? Lang.EN : Lang.DE;
  const { data: options } = useGetQuery<ApiOptionLists>({ queryKey: ["options"], apiPath: apiPathOption });
  const { allLinkedOpportunities } = useGetMultiOpportunityLinked([agentId]);
  const [file, setFile] = useState<LoadedFile>();
  const [fileError, setFileError] = useState<string>();
  const [report, setReport] = useState<ApiVolunteerImportResult>();
  const [reportLines, setReportLines] = useState<number[]>([]);
  const [reportWarnings, setReportWarnings] = useState<VolunteerCsvWarning[][]>([]);
  const [skippedExample, setSkippedExample] = useState(false);
  const knownTitles = {
    languages: optionTitles(options?.language),
    activities: optionTitles(options?.activity),
    skills: optionTitles(options?.skill),
    districts: optionTitles(options?.district),
  };
  const openOpportunityTitles = (allLinkedOpportunities as ApiOpportunityGetList[])
    .filter(({ statusOpportunity }) => OPEN_OPPORTUNITY_STATUSES.includes(statusOpportunity))
    .map(({ title }) => title);
  const fileInputId = useId();
  const version = useRef(0);
  const reportVersion = useRef(0);

  const { mutate: runImport, isPending } = useImportVolunteers(agentId, (result) => {
    if (reportVersion.current !== version.current) return;
    setReport(result);
    if (!result.dryRun && result.invalid === 0) setFile(undefined);
  });

  useEffect(() => {
    onPendingChange?.(isPending);
  }, [isPending, onPendingChange]);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const current = ++version.current;
    const input = event.target;
    setFile(undefined);
    setReport(undefined);
    setFileError(undefined);
    const picked = input.files?.[0];
    if (!picked) return;
    const text = await picked.text();
    input.value = "";
    if (current !== version.current) return;

    const parsed = parseVolunteerCsv(text, knownTitles);
    setSkippedExample(parsed.status === "ok" && parsed.skippedExample);
    if (parsed.status === "empty") {
      setFileError(t(`${i18nPrefix}.empty`));
    } else if (parsed.status === "missing-columns") {
      setFileError(t(`${i18nPrefix}.missingColumns`, { columns: parsed.columns.join(", ") }));
    } else if (parsed.status === "duplicate-columns") {
      setFileError(t(`${i18nPrefix}.duplicateColumns`, { columns: parsed.columns.join(", ") }));
    } else if (parsed.overLimit.length > 0) {
      setFileError(
        t(`${i18nPrefix}.overLimit`, {
          cells: parsed.overLimit
            .map(
              ({ line, column }) => `${t(`${i18nPrefix}.line`)} ${line}: ${VOLUNTEER_EXPORT_CSV_HEADERS[lang][column]}`,
            )
            .join(", "),
        }),
      );
    } else if (parsed.rows.length > VOLUNTEER_IMPORT_MAX_ROWS) {
      setFileError(t(`${i18nPrefix}.tooMany`, { max: VOLUNTEER_IMPORT_MAX_ROWS }));
    } else {
      setFile({ rows: parsed.rows, lines: parsed.lines, warnings: parsed.warnings });
    }
  };

  const submit = (dryRun: boolean) => {
    if (!file) return;
    reportVersion.current = version.current;
    setReportLines(file.lines);
    setReportWarnings(file.warnings);
    runImport(dryRun ? { rows: file.rows, dryRun } : { rows: file.rows });
  };

  const downloadTemplate = () => {
    const rows = volunteerTemplateRows(lang, { ...knownTitles, opportunities: openOpportunityTitles } as Required<
      typeof knownTitles
    > & { opportunities: string[] });
    saveFile(new Blob([toCsvText(rows)], { type: "text/csv;charset=utf-8" }), t(`${i18nPrefix}.templateFile`));
  };

  const canImport = Boolean(file) && report?.dryRun === true && report.invalid === 0 && report.created > 0;

  return (
    <Section>
      <Heading4 margin={0}>{t(`${i18nPrefix}.title`)}</Heading4>
      {agentTitle && <Paragraph>{t(`${i18nPrefix}.target`, { title: agentTitle })}</Paragraph>}
      <Paragraph>{t(`${i18nPrefix}.helper`)}</Paragraph>
      <CompactAction>
        <Button
          text={t(`${i18nPrefix}.template`)}
          width="auto"
          padding="var(--spacing-8) var(--spacing-16)"
          textFontSize="var(--font-size-sm)"
          onClick={downloadTemplate}
        />
      </CompactAction>
      <FileField>
        <FileLabel htmlFor={fileInputId}>{t(`${i18nPrefix}.file`)}</FileLabel>
        <input id={fileInputId} type="file" accept=".csv,text/csv" onChange={handleFile} />
      </FileField>
      {fileError && <Paragraph color="var(--color-red-600)">{fileError}</Paragraph>}
      {file && <Paragraph>{t(`${i18nPrefix}.rowsLoaded`, { count: file.rows.length })}</Paragraph>}
      {skippedExample && <Paragraph>{t(`${i18nPrefix}.exampleSkipped`)}</Paragraph>}
      {file && (
        <Button text={t(`${i18nPrefix}.preview`)} width="auto" disabled={isPending} onClick={() => submit(true)} />
      )}
      {canImport && (
        <Button text={t(`${i18nPrefix}.import`)} width="auto" disabled={isPending} onClick={() => submit(false)} />
      )}
      {report && <ImportReport report={report} lines={reportLines} warnings={reportWarnings} />}
    </Section>
  );
}

function ImportReport({
  report,
  lines,
  warnings,
}: {
  report: ApiVolunteerImportResult;
  lines: number[];
  warnings: VolunteerCsvWarning[][];
}) {
  const { t } = useTranslation();
  const summaryKey = report.invalid > 0 && !report.dryRun ? "rejected" : report.dryRun ? "summary" : "imported";

  return (
    <>
      <Paragraph>
        {t(`${i18nPrefix}.${summaryKey}`, {
          created: report.created,
          skipped: report.skipped,
          invalid: report.invalid,
        })}
      </Paragraph>
      <TableContainer>
        <Table>
          <TableBody>
            <TableRow>
              <TableCell>{t(`${i18nPrefix}.line`)}</TableCell>
              <TableCell>{t(`${i18nPrefix}.email`)}</TableCell>
              <TableCell>{t(`${i18nPrefix}.outcome`)}</TableCell>
              <TableCell>{t(`${i18nPrefix}.details`)}</TableCell>
              <TableCell>{t(`${i18nPrefix}.warningsTitle`)}</TableCell>
            </TableRow>
            {report.rows.map((row, index) => (
              <TableRow key={row.row} $isLast={index === report.rows.length - 1}>
                <TableCell>{lines[row.row] ?? "—"}</TableCell>
                <TableCell>{row.email}</TableCell>
                <TableCell>{t(`${i18nPrefix}.outcomes.${row.outcome}`)}</TableCell>
                <TableCell>
                  {row.skipReason
                    ? t(`${i18nPrefix}.skipReasons.${row.skipReason}`)
                    : (row.errors ?? []).map((error) => translateRowError(error, t)).join("; ")}
                </TableCell>
                <TableCell>
                  {[
                    ...(warnings[row.row] ?? []).map((warning) => translateWarning(warning, t)),
                    ...(row.warnings ?? []).map((warning) => translateBackendWarning(warning, t)),
                  ].join("; ")}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
