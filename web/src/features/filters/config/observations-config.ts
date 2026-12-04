import { observationsTableCols } from "@langfuse/shared";
import {
  dropNumericMetadataFilters,
  omitFilterFacets,
  type FilterConfig,
} from "@/src/features/filters/lib/filter-config";
import type { ColumnToBackendKeyMap } from "@/src/features/filters/lib/filter-transform";
import { renderFilterIcon } from "@/src/components/ItemBadge";
import { renderLevelIcon } from "@/src/components/ObservationLevelTag";

export type ObservationsOmittableFilterColumn = "model" | "promptName";

/**
 * Maps frontend column IDs to backend-expected column IDs
 * Frontend uses "tags" but backend CH mapping expects "traceTags" for trace tags on observations table
 */
export const OBSERVATION_COLUMN_TO_BACKEND_KEY: ColumnToBackendKeyMap = {
  tags: "traceTags",
};

export const observationFilterConfig: FilterConfig = {
  tableName: "observations",

  columnDefinitions: observationsTableCols,

  migrateFilterState: dropNumericMetadataFilters,

  defaultExpanded: ["environment", "name"],

  facets: [
    {
      type: "categorical" as const,
      column: "environment",
      label: "환경",
    },
    {
      type: "categorical" as const,
      column: "type",
      label: "종류",
      renderIcon: renderFilterIcon,
    },
    {
      type: "categorical" as const,
      column: "name",
      label: "이름",
    },
    {
      type: "categorical" as const,
      column: "traceName",
      label: "Trace 이름",
    },
    {
      // Tags are a primary, user-defined filter — keep them near the identity
      // facets at the top of the sidebar rather than buried mid-list (LFE-10494).
      type: "categorical" as const,
      column: "tags",
      label: "Trace 태그",
    },
    {
      // Display name is "Status"; column id stays `level` to match the
      // observation-level API field and saved filters.
      type: "categorical" as const,
      column: "level",
      label: "상태",
      renderIcon: renderLevelIcon,
    },
    {
      type: "categorical" as const,
      column: "model",
      label: "모델",
    },
    {
      type: "categorical" as const,
      column: "modelId",
      label: "모델 ID",
    },
    {
      type: "categorical" as const,
      column: "promptName",
      label: "Prompt 이름",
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
      type: "numeric" as const,
      column: "latency",
      label: "걸린 시간",
      min: 0,
      max: 60,
      unit: "s",
    },
    {
      type: "numeric" as const,
      column: "timeToFirstToken",
      label: "첫 Token까지 시간",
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
      column: "toolDefinitions",
      label: "쓸 수 있는 도구",
      min: 0,
      max: 25,
    },
    {
      type: "numeric" as const,
      column: "toolCalls",
      label: "도구 호출",
      min: 0,
      max: 25,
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

export function getObservationsFilterConfig(
  omittedFilter: ObservationsOmittableFilterColumn[] = [],
): FilterConfig {
  return omitFilterFacets(observationFilterConfig, omittedFilter);
}
