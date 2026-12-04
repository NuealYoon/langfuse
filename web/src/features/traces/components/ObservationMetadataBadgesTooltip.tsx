/* eslint-disable @repo/component-file-structure, @typescript-eslint/no-use-before-define */
/** Cost and token metrics for the trace, observation and session headers; breakdowns open on hover. */

import { Metric } from "@/src/components/design-system/Metric/Metric";
import { UsageCostWarningBadge } from "@/src/features/traces/components/UsageCostWarningBadge";
import {
  BreakdownTooltip,
  type CostSource,
  type PriceSource,
} from "@/src/features/traces/components/BreakdownTooltip";
import { compactNumberFormatter, usdFormatter } from "@/src/utils/numbers";

/** Header cost: short, with the exact value on hover. */
export const formatMetricCost = (cost: number) => usdFormatter(cost, 2, 3);

/** Header tokens, e.g. "21k tokens". */
export const formatMetricTokens = (tokens: number) =>
  `${compactNumberFormatter(tokens, 0).toLowerCase()} tokens`;

type CostBadgeProps =
  | {
      variant?: "cost";
      totalCost: number;
      costDetails: Record<string, number>;
      priceSource?: PriceSource;
      costSource?: CostSource;
    }
  /** A generation nothing priced; the tooltip differs when no usage was sent either. */
  | { variant: "missing"; projectId: string; hasUsage: boolean };

export function CostBadge(props: CostBadgeProps) {
  if (props.variant === "missing") {
    return (
      <UsageCostWarningBadge
        projectId={props.projectId}
        label="비용 없음"
        description={
          props.hasUsage
            ? "이 generation에 맞는 모델 요금이 없습니다. 모델 정의를 추가하거나 비용을 직접 보내세요."
            : "이 generation에는 Token 사용량도 비용도 오지 않았습니다. Token 사용량과 모델 이름을 보내거나 비용을 직접 보내세요."
        }
      />
    );
  }
  const { totalCost, costDetails, priceSource, costSource } = props;
  if (!hasBreakdown(costDetails)) {
    return (
      <Metric
        value={formatMetricCost(totalCost)}
        title={`정확한 값 $${totalCost.toFixed(6)}`}
      />
    );
  }
  return (
    <BreakdownTooltip
      details={costDetails}
      isCost={true}
      priceSource={priceSource}
      costSource={costSource}
    >
      <Metric interactive value={formatMetricCost(totalCost)} />
    </BreakdownTooltip>
  );
}

/** A breakdown of nothing but zeros has nothing to say. */
export const hasBreakdown = (details: Record<string, number>) =>
  Object.values(details).some((value) => value > 0);
