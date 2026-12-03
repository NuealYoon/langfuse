import { scoresTableCols, type FilterState } from "@langfuse/shared";
import type { FilterConfig } from "@/src/features/filters/lib/filter-config";
import type { ColumnToBackendKeyMap } from "@/src/features/filters/lib/filter-transform";

// Maps frontend column IDs to backend-expected column IDs
// Frontend uses "tags" but backend CH mapping expects "trace_tags" for trace tags on scores table
export const SCORE_COLUMN_TO_BACKEND_KEY: ColumnToBackendKeyMap = {
  tags: "trace_tags",
};

export type ScoresTableHiddenColumn =
  | "traceId"
  | "traceName"
  | "observationId"
  | "jobConfigurationId"
  | "userId"
  | "traceTags";

const SCORES_HIDDEN_COLUMN_TO_FILTER_COLUMN: Partial<
  Record<ScoresTableHiddenColumn, string>
> = {
  traceTags: "tags",
};

const scoreFilterConfig: FilterConfig = {
  tableName: "scores",

  columnDefinitions: scoresTableCols,

  defaultExpanded: ["environment", "name"],

  defaultSidebarCollapsed: true,

  facets: [
    {
      type: "categorical" as const,
      column: "environment",
      label: "환경",
    },
    {
      type: "categorical" as const,
      column: "name",
      label: "이름",
    },
    {
      type: "categorical" as const,
      column: "source",
      label: "매긴 곳",
    },
    {
      type: "boolean" as const,
      column: "isEvaluatorTest",
      label: "평가자 시험",
    },
    {
      type: "categorical" as const,
      column: "dataType",
      label: "자료 종류",
    },
    {
      type: "stringKeyValue" as const,
      column: "metadata",
      label: "덧붙인 정보",
    },
    {
      type: "numeric" as const,
      column: "value",
      label: "숫자 값",
      tooltip:
        "숫자 값으로 점수를 찾습니다. BOOLEAN 점수는 아래 「참 · 거짓 값」, CATEGORICAL 점수는 아래 「분류 값」을 쓰세요.",
      min: 0,
      max: 1,
      step: 0.01,
    },
    {
      type: "categorical" as const,
      column: "booleanValue",
      label: "참 · 거짓 값",
      tooltip: "BOOLEAN 점수를 참 또는 거짓으로 찾습니다.",
      disableTextFilter: true,
    },
    {
      type: "categorical" as const,
      column: "stringValue",
      label: "분류 값",
      tooltip: "글 값으로 점수를 찾습니다. CATEGORICAL 점수에만 씁니다.",
    },
    {
      type: "string" as const,
      column: "traceId",
      label: "Trace ID",
    },
    {
      type: "string" as const,
      column: "sessionId",
      label: "Session ID",
    },
    {
      type: "categorical" as const,
      column: "traceName",
      label: "Trace 이름",
    },
    {
      type: "string" as const,
      column: "observationId",
      label: "Observation ID",
    },
    {
      type: "categorical" as const,
      column: "userId",
      label: "사용자 ID",
    },
    {
      type: "categorical" as const,
      column: "tags",
      label: "Trace 태그",
    },
  ],
};

/**
 * Scopes the scores table to one observation. `includeTraceLevelScores` widens it
 * to the trace's trace-level scores as well — `observation_id` is `''`-equals-NULL
 * in the ClickHouse mapping, so "any of ['', id]" is the OR, matching each score
 * row once (LFE-14405).
 */
export function observationScopeFilter(
  observationId: string | undefined,
  includeTraceLevelScores: boolean,
): FilterState {
  if (!observationId) return [];
  return includeTraceLevelScores
    ? [
        {
          column: "observationId",
          type: "stringOptions",
          operator: "any of",
          value: ["", observationId],
        },
      ]
    : [
        {
          column: "observationId",
          type: "string",
          operator: "=",
          value: observationId,
        },
      ];
}

export function getScoreFilterConfig(
  hiddenColumns: ScoresTableHiddenColumn[] = [],
): FilterConfig {
  if (hiddenColumns.length === 0) {
    return scoreFilterConfig;
  }
  const hiddenColumnSet = new Set<string>(
    hiddenColumns.map(
      (column) => SCORES_HIDDEN_COLUMN_TO_FILTER_COLUMN[column] ?? column,
    ),
  );

  return {
    ...scoreFilterConfig,
    defaultExpanded: scoreFilterConfig.defaultExpanded?.filter(
      (column) => !hiddenColumnSet.has(column),
    ),
    facets: scoreFilterConfig.facets.filter(
      (facet) => !hiddenColumnSet.has(facet.column),
    ),
  };
}
