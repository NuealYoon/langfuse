import { tracesTableCols } from "@langfuse/shared";
import {
  dropNumericMetadataFilters,
  omitFilterFacets,
  type FilterConfig,
} from "@/src/features/filters/lib/filter-config";
import { renderLevelIcon } from "@/src/components/ObservationLevelTag";

export type TraceOmittableFilterColumn = "userId" | "sessionId";

export const traceFilterConfig: FilterConfig = {
  tableName: "traces",

  // Bookmarking is gone from the UI, so the sidebar no longer knows the
  // column: a `bookmarked` filter left in a saved view or an old deep link is
  // dropped rather than silently narrowing the rows nobody can widen again.
  // The shared definition stays for the public API.
  columnDefinitions: tracesTableCols.filter((col) => col.id !== "bookmarked"),

  migrateFilterState: dropNumericMetadataFilters,

  defaultExpanded: ["environment", "traceName"],

  facets: [
    {
      type: "categorical" as const,
      column: "environment",
      label: "환경",
    },
    {
      type: "categorical" as const,
      column: "traceName",
      label: "Trace 이름",
    },
    {
      type: "string" as const,
      column: "id",
      label: "Trace ID",
    },
    {
      type: "categorical" as const,
      column: "userId",
      label: "사용자 ID",
    },
    {
      type: "categorical" as const,
      column: "sessionId",
      label: "Session ID",
    },
    {
      // Tags are a primary, user-defined filter — keep them near the identity
      // facets at the top of the sidebar rather than buried mid-list (LFE-10494).
      type: "categorical" as const,
      column: "traceTags",
      label: "태그",
    },
    {
      type: "stringKeyValue" as const,
      column: "metadata",
      label: "덧붙인 정보",
    },
    {
      type: "string" as const,
      column: "version",
      label: "버전",
    },
    {
      type: "string" as const,
      column: "release",
      label: "릴리스",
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
    {
      // Product direction is to call observation levels "Status" everywhere.
      // Display relabel only; the column id / grammar field stays `level`.
      type: "categorical" as const,
      column: "level",
      label: "상태",
      renderIcon: renderLevelIcon,
    },
    {
      type: "numeric" as const,
      column: "latency",
      label: "걸린 시간",
      min: 0,
      max: 60,
      unit: "s",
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
  ],
};

export function getTraceFilterConfig(
  omittedFilter: TraceOmittableFilterColumn[] = [],
): FilterConfig {
  return omitFilterFacets(traceFilterConfig, omittedFilter);
}
