import {
  EvalTargetObject,
  eventsTableCols,
  validateEvaluatorFiltersForTarget,
  type FilterState,
} from "@langfuse/shared";

const MEASURE_COLUMNS = new Set([
  "latency",
  "timeToFirstToken",
  "tokensPerSecond",
  "inputTokens",
  "outputTokens",
  "totalTokens",
  "inputCost",
  "outputCost",
  "totalCost",
]);
const SCORE_COLUMNS = new Set([
  "scores_avg",
  "score_categories",
  "score_booleans",
  "trace_scores_avg",
  "trace_score_categories",
  "trace_score_booleans",
]);

function unsupportedFilterReason(filter: FilterState[number]) {
  const suffix = "이 필터는 시험할 Observation을 고를 때만 씁니다.";
  if (MEASURE_COLUMNS.has(filter.column)) {
    return `평가 규칙에서는 아직 걸린 시간 · 비용 · Token으로 거를 수 없습니다. ${suffix}`;
  }
  if (SCORE_COLUMNS.has(filter.column)) {
    return `평가 규칙에서는 아직 점수로 거를 수 없습니다. ${suffix}`;
  }
  const label =
    eventsTableCols.find((column) => column.id === filter.column)?.name ??
    filter.column;
  return `평가 규칙에서는 아직 「${label}」(으)로 거를 수 없습니다. ${suffix}`;
}

export function classifySampleFiltersForRule(filter: FilterState) {
  const validation = validateEvaluatorFiltersForTarget({
    targetObject: EvalTargetObject.EVENT,
    filter,
  });
  const unsupportedIndexes = new Set(
    validation.issues.flatMap((issue) =>
      issue.index === null ? filter.map((_, index) => index) : [issue.index],
    ),
  );
  const unsupportedReasons = new Map<number, string>();
  for (const index of unsupportedIndexes) {
    const condition = filter[index];
    if (condition) {
      unsupportedReasons.set(index, unsupportedFilterReason(condition));
    }
  }

  return {
    supportedFilters: filter.filter(
      (_, index) => !unsupportedIndexes.has(index),
    ),
    unsupportedReasons,
  };
}
