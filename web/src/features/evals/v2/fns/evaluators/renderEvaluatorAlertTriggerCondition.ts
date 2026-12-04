import { startCase } from "lodash";
import type { z } from "zod";

import { type metricAggregations } from "@langfuse/shared";
import type { MonitorThresholdOperator } from "@langfuse/shared/monitors";

const operatorSymbol: Record<MonitorThresholdOperator, string> = {
  GT: ">",
  GTE: "≥",
  LT: "<",
  LTE: "≤",
  EQ: "=",
  NEQ: "≠",
};

const AGGREGATION_LABELS: Record<string, string> = {
  avg: "평균",
  sum: "합계",
  min: "최소",
  max: "최대",
  count: "개수",
};

const aggregationLabel = (
  aggregation: z.infer<typeof metricAggregations>,
): string =>
  /^p\d+$/.test(aggregation)
    ? aggregation
    : (AGGREGATION_LABELS[aggregation] ?? startCase(aggregation));

/** Renders an evaluator alert boundary, e.g. "Count > 5". */
export function renderEvaluatorAlertTriggerCondition({
  metric,
  thresholdOperator,
  alertThreshold,
}: {
  metric: { measure: string; aggregation: z.infer<typeof metricAggregations> };
  thresholdOperator: MonitorThresholdOperator;
  alertThreshold: number;
}): string {
  const metricLabel =
    metric.measure === "count"
      ? "개수"
      : `${aggregationLabel(metric.aggregation)} ${startCase(metric.measure).toLowerCase()}`;

  return `${metricLabel} ${operatorSymbol[thresholdOperator]} ${alertThreshold}`;
}
