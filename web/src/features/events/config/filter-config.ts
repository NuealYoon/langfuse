import { eventsTableCols, type FilterState } from "@langfuse/shared";
import {
  omitFilterFacets,
  type FilterConfig,
} from "@/src/features/filters/lib/filter-config";
import { renderFilterIcon } from "@/src/components/ItemBadge";
import { renderLevelIcon } from "@/src/components/ObservationLevelTag";

// Helper function to get column name from eventsTableCols by ID
export const getEventsColumnName = (id: string): string => {
  const column = eventsTableCols.find((col) => col.id === id);
  if (!column) {
    throw new Error(`Column ${id} not found in eventsTableCols`);
  }
  return column.name;
};

const isBooleanEqualityOperator = (operator: string): operator is "=" | "<>" =>
  operator === "=" || operator === "<>";

const migrateLegacyRootObservationFilters = (
  filters: FilterState,
): FilterState => {
  const hasRootObservationFilter = filters.some(
    (filter) =>
      filter.column === "isRootObservation" &&
      filter.type === "boolean" &&
      isBooleanEqualityOperator(filter.operator),
  );

  return filters.flatMap((filter) => {
    if (
      filter.column === "isRootObservation" &&
      filter.type === "boolean" &&
      isBooleanEqualityOperator(filter.operator)
    ) {
      return [
        {
          ...filter,
          operator: "=" as const,
          value: filter.operator === "<>" ? !filter.value : filter.value,
        },
      ];
    }

    if (
      (filter.column === "hasParentObservation" ||
        filter.column === "Has Parent Observation") &&
      filter.type === "boolean" &&
      isBooleanEqualityOperator(filter.operator)
    ) {
      if (hasRootObservationFilter) {
        return [];
      }

      return [
        {
          ...filter,
          column: "isRootObservation",
          operator: "=" as const,
          value: filter.operator === "=" ? !filter.value : filter.value,
        },
      ];
    }

    return [filter];
  });
};

export type ObservationEventsOmittableFilterColumn =
  | "sessionId"
  | "userId"
  | "promptName"
  | "topics";

export const observationEventsFilterConfig: FilterConfig = {
  tableName: "observations-events",

  columnDefinitions: eventsTableCols,

  defaultExpanded: ["environment", "name", "isRootObservation", "type"],

  migrateFilterState: migrateLegacyRootObservationFilters,

  // Observation-table facet order follows real sidebar usage (PostHog
  // `filters:applied`): the most-applied columns sit at the top.
  facets: [
    {
      type: "boolean" as const,
      column: "isRootObservation",
      label: "맨 위 Observation",
      tooltip:
        "Trace의 맨 위에 있거나 SDK가 앱의 시작으로 표시한 Observation입니다. True를 고르면 맨 위 Observation만 보입니다.",
    },
    {
      type: "categorical" as const,
      column: "name",
      label: "이름",
    },
    {
      type: "categorical" as const,
      column: "type",
      label: "종류",
      help: {
        description:
          "Trace 안의 일을 generation, span, tool, chain, agent 같은 종류로 나눈 것입니다.",
        href: "https://langfuse.com/docs/observability/features/observation-types",
      },
      renderIcon: renderFilterIcon,
    },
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
      type: "stringKeyValue" as const,
      column: "metadata",
      label: "덧붙인 정보",
    },
    {
      // Tags are a primary, user-defined filter — keep them near the identity
      // facets at the top of the sidebar rather than buried mid-list (LFE-10494).
      type: "categorical" as const,
      column: "traceTags",
      label: "Trace 태그",
    },
    {
      type: "categorical" as const,
      column: "sessionId",
      label: "Session ID",
    },
    {
      type: "categorical" as const,
      column: "userId",
      label: "사용자 ID",
    },
    {
      type: "string" as const,
      column: "traceId",
      label: "Trace ID",
    },
    {
      // Display name comes from eventsTableCols so the sidebar and table
      // column stay aligned. Column id stays `level`.
      type: "categorical" as const,
      column: "level",
      label: "상태",
      renderIcon: renderLevelIcon,
    },
    {
      type: "categorical" as const,
      column: "providedModelName",
      label: "모델 이름",
    },
    {
      type: "categorical" as const,
      column: "promptName",
      label: "Prompt 이름",
    },
    {
      type: "numeric" as const,
      column: "latency",
      label: "걸린 시간(초)",
      min: 0,
      max: 60,
      unit: "s",
    },
    {
      type: "numericKeyValue" as const,
      column: "scores_avg",
      label: "숫자 점수",
    },
    {
      type: "categorical" as const,
      column: "modelId",
      label: "모델 ID",
    },
    {
      type: "categorical" as const,
      column: "version",
      label: "버전",
    },
    {
      type: "categorical" as const,
      column: "release",
      label: "릴리스",
    },
    {
      type: "string" as const,
      column: "statusMessage",
      label: "상태 설명",
    },
    {
      type: "categorical" as const,
      column: "ingestionApiKey",
      label: "API 키",
    },
    {
      type: "categorical" as const,
      column: "ingestionSdkName",
      label: "SDK 이름",
    },
    {
      type: "categorical" as const,
      column: "ingestionSdkVersion",
      label: "SDK 버전",
    },
    {
      type: "categorical" as const,
      column: "ingestionSource",
      label: "보낸 곳",
    },
    {
      type: "categorical" as const,
      column: "experimentDatasetId",
      label: "평가 실행 데이터셋 ID",
    },
    {
      type: "categorical" as const,
      column: "experimentId",
      label: "평가 실행 ID",
    },
    {
      type: "categorical" as const,
      column: "experimentName",
      label: "평가 실행 이름",
    },
    {
      type: "numeric" as const,
      column: "timeToFirstToken",
      label: "첫 Token까지(초)",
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
      column: "cachedInputTokens",
      label: "캐시한 입력 Token",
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
      label: "입력 비용($)",
      min: 0,
      max: 100,
      unit: "$",
    },
    {
      type: "numeric" as const,
      column: "cachedInputCost",
      label: "캐시한 입력 비용($)",
      min: 0,
      max: 100,
      unit: "$",
    },
    {
      type: "numeric" as const,
      column: "outputCost",
      label: "출력 비용($)",
      min: 0,
      max: 100,
      unit: "$",
    },
    {
      type: "numeric" as const,
      column: "totalCost",
      label: "비용($)",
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
      type: "categorical" as const,
      column: "skillNamesAvailable",
      label: "Skill 이름(쓸 수 있는 것)",
    },
    {
      type: "categorical" as const,
      column: "skillsNamesLoaded",
      label: "Skill 이름(불러온 것)",
    },
    {
      type: "numeric" as const,
      column: "toolDefinitions",
      label: "쓸 수 있는 도구 수",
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

/** Added by the tracing table only when canViewTopics passes, so inheriting sidebars never show it. */
export const topicsFilterFacet = {
  type: "keyValue" as const,
  column: "topics",
  label: "주제",
};

/**
 * The events table's sidebar config. Its metadata facet also offers numeric
 * comparisons: the events table compiles filters through the events
 * predicate source. `observationEventsFilterConfig` itself, which the
 * sessions and users sidebars reuse, keeps the text-only facet: the users
 * and sessions list servers build filters with `createFilterFromFilterState`,
 * which rejects `numberObject` on metadata.
 */
export function getObservationEventsFilterConfig(
  omittedFilter: ObservationEventsOmittableFilterColumn[] = [],
): FilterConfig {
  const config = omitFilterFacets(observationEventsFilterConfig, omittedFilter);
  return {
    ...config,
    facets: config.facets.map((facet) =>
      facet.type === "stringKeyValue" && facet.column === "metadata"
        ? { ...facet, numericValues: true }
        : facet,
    ),
  };
}
