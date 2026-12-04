import { Tooltip } from "@/src/components/design-system/Tooltip/Tooltip";

const EXPLANATION: Record<NotRecordedMetricProps["metric"], string> = {
  cost: "이 평가 실행에는 비용 기록이 없습니다. 비용은 호출이 알려 준 token 수와 모델 가격으로 계산합니다.",
  latency:
    "이 평가 실행에는 걸린 시간 기록이 없습니다. 걸린 시간은 span이 알려 준 시작 시간과 끝난 시간으로 계산합니다.",
};

type NotRecordedMetricProps = { metric: "cost" | "latency" };

/**
 * A bare `0` or `-` for cost or latency reads as broken instrumentation, so name
 * what is missing instead.
 */
export const NotRecordedMetric = ({ metric }: NotRecordedMetricProps) => (
  <Tooltip label={EXPLANATION[metric]}>
    {({ getTriggerProps }) => (
      <span
        {...getTriggerProps()}
        className="text-muted-foreground/70 cursor-default"
      >
        기록 없음
      </span>
    )}
  </Tooltip>
);
