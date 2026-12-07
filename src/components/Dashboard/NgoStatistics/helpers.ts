import {
  AGENT_STATISTICS_CSV_COLUMNS,
  AgentStatisticsCsvColumn,
  ApiAgentStatisticsGet,
  ApiAgentStatisticsQuery,
  Lang,
  OpportunityStatusType,
  StatisticsGranularity,
  StatisticsGroupBy,
} from "need4deed-sdk";
import { ChartRow, ChartSeries, formatPeriod, toStatisticsQuery } from "../Home/Statistics/helpers";

export type MonthlyNumber = Exclude<AgentStatisticsCsvColumn, "month">;

export const MONTHLY_NUMBERS = AGENT_STATISTICS_CSV_COLUMNS.filter(
  (column): column is MonthlyNumber => column !== "month",
);

export const OPPORTUNITY_STATUS_ORDER: OpportunityStatusType[] = [
  OpportunityStatusType.NEW,
  OpportunityStatusType.SEARCHING,
  OpportunityStatusType.ACTIVE,
  OpportunityStatusType.INACTIVE,
  OpportunityStatusType.PAST,
];

const CHART_COLOR = "var(--color-blue-500)";

export function statisticsTarget(
  projectId: number | undefined,
  agentIds: number[],
): { agentId?: number; scope: Pick<ApiAgentStatisticsQuery, "agentId"> } {
  return { agentId: projectId ?? agentIds[0], scope: projectId ? { agentId: projectId } : {} };
}

export function toAgentStatisticsRange(from?: Date, to?: Date): Pick<ApiAgentStatisticsQuery, "from" | "to"> {
  const range = toStatisticsQuery(StatisticsGranularity.MONTH, StatisticsGroupBy.NONE, from, to);
  return {
    ...(range.from ? { from: range.from } : {}),
    ...(range.to ? { to: range.to } : {}),
  };
}

export function buildMonthlyChart(
  { months }: ApiAgentStatisticsGet,
  number: MonthlyNumber,
  lang: Lang,
  label: string,
): { rows: ChartRow[]; series: ChartSeries[]; isEmpty: boolean } {
  return {
    series: [{ key: number, label, color: CHART_COLOR }],
    rows: months.map((month) => ({
      period: month.month,
      label: formatPeriod(month.month, StatisticsGranularity.MONTH, lang),
      total: month[number],
      values: { [number]: month[number] },
    })),
    isEmpty: months.every((month) => month[number] === 0),
  };
}
