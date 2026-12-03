import {
  omitFilterFacets,
  type Facet,
  type FilterConfig,
} from "@/src/features/filters/lib/filter-config";
import { sessionsEventsViewCols, sessionsViewCols } from "@langfuse/shared";
import type { ColumnToBackendKeyMap } from "@/src/features/filters/lib/filter-transform";

export type SessionOmittableFilterColumn = "userIds";

/**
 * Maps frontend column IDs to backend-expected column IDs
 * Frontend uses "tags" but backend CH mapping expects "traceTags" for trace tags on sessions table
 */
export const SESSION_COLUMN_TO_BACKEND_KEY: ColumnToBackendKeyMap = {
  tags: "traceTags",
};

export const sessionFilterConfig: FilterConfig = {
  tableName: "sessions",

  // Bookmarking is gone from the UI, so the sidebar no longer knows the
  // column: a `bookmarked` filter left in a saved view or an old deep link is
  // dropped rather than silently narrowing the rows nobody can widen again.
  // The shared definition stays for the public API.
  columnDefinitions: sessionsViewCols.filter((col) => col.id !== "bookmarked"),

  defaultExpanded: ["environment"],

  facets: [
    {
      type: "categorical" as const,
      column: "environment",
      label: "환경",
    },
    {
      type: "string" as const,
      column: "id",
      label: "Session ID",
    },
    {
      type: "categorical" as const,
      column: "userIds",
      label: "사용자 ID",
    },
    {
      type: "categorical" as const,
      column: "tags",
      label: "Trace 태그",
    },
    {
      type: "numeric" as const,
      column: "sessionDuration",
      label: "걸린 시간",
      min: 0,
      max: 3600,
      unit: "s",
    },
    {
      type: "numeric" as const,
      column: "countTraces",
      label: "Trace 수",
      min: 0,
      max: 1000,
    },
    {
      type: "numeric" as const,
      column: "inputTokens",
      label: "입력 Token",
      min: 0,
      max: 1000000,
    },
    {
      type: "numeric" as const,
      column: "outputTokens",
      label: "출력 Token",
      min: 0,
      max: 1000000,
    },
    {
      type: "numeric" as const,
      column: "totalTokens",
      label: "전체 Token",
      min: 0,
      max: 1000000,
    },
    {
      type: "numeric" as const,
      column: "inputCost",
      label: "입력 비용",
      min: 0,
      max: 100,
      unit: "$",
    },
    {
      type: "numeric" as const,
      column: "outputCost",
      label: "출력 비용",
      min: 0,
      max: 100,
      unit: "$",
    },
    {
      type: "numeric" as const,
      column: "totalCost",
      label: "전체 비용",
      min: 0,
      max: 100,
      unit: "$",
    },
    {
      type: "keyValue" as const,
      column: "score_categories",
      label: "분류 점수",
    },
    {
      type: "numericKeyValue" as const,
      column: "scores_avg",
      label: "숫자 점수",
    },
    {
      type: "booleanKeyValue" as const,
      column: "score_booleans",
      label: "참 · 거짓 점수",
    },
    {
      type: "numeric" as const,
      column: "commentCount",
      label: "의견 수",
      min: 0,
      max: 100,
    },
    {
      type: "string" as const,
      column: "commentContent",
      label: "의견 내용",
    },
  ],
};

const sessionMetadataFacet: Facet = {
  type: "stringKeyValue",
  column: "metadata",
  label: "덧붙인 정보",
};

export const sessionEventsFilterConfig: FilterConfig = {
  ...sessionFilterConfig,
  columnDefinitions: sessionsEventsViewCols.filter(
    (col) => col.id !== "bookmarked",
  ),
  facets: sessionFilterConfig.facets.flatMap((facet) =>
    facet.column === "tags"
      ? [
          facet,
          sessionMetadataFacet,
          {
            type: "categorical" as const,
            column: "toolNames",
            label: "도구 이름(쓸 수 있는 것)",
          },
          {
            type: "categorical" as const,
            column: "calledToolNames",
            label: "도구 이름(부른 것)",
          },
          {
            type: "numeric" as const,
            column: "toolCalls",
            label: "도구 호출",
            min: 0,
            max: 25,
          },
        ]
      : [facet],
  ),
};

export function getSessionFilterConfig(
  omittedFilter: SessionOmittableFilterColumn[] = [],
  fromEvents = false,
): FilterConfig {
  return omitFilterFacets(
    fromEvents ? sessionEventsFilterConfig : sessionFilterConfig,
    omittedFilter,
  );
}
