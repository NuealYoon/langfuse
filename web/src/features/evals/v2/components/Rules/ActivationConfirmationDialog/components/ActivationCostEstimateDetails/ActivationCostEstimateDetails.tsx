import { Slider } from "@/src/components/ui/Slider";
import { InfoTooltip } from "@/src/components/ui/InfoTooltip/InfoTooltip";
import {
  SAMPLING_SLIDER_MIN,
  SAMPLING_SLIDER_STEP,
} from "@/src/features/evals/v2/constants/ruleSampling";
import type { ActivationEstimate } from "@/src/features/evals/v2/fns/requestRuleActivation";
import { compactNumberFormatter } from "@/src/utils/numbers";
import { ActivationCostEstimateView } from "../ActivationCostEstimateView/ActivationCostEstimateView";

export function ActivationCostEstimateDetails({
  estimates: baseEstimates,
  unavailableEstimateCount,
  matchingObservations,
  sampling,
  onSamplingChange,
  descriptionAsTooltip = false,
}: {
  estimates: ActivationEstimate[];
  unavailableEstimateCount: number;
  matchingObservations: number;
  sampling: number;
  onSamplingChange?: (sampling: number) => void;
  descriptionAsTooltip?: boolean;
}) {
  const hasNoMatchingObservations = matchingObservations === 0;
  const hasOnlyUnavailableEstimates =
    baseEstimates.length === 0 && unavailableEstimateCount > 0;
  const sampledObservations = Math.round(matchingObservations * sampling);
  const estimates = baseEstimates.map((estimate) => ({
    ...estimate,
    sampling,
    estimatedCostUsd:
      estimate.matchingObservations * sampling * estimate.testRunCostUsd,
  }));
  const description = (() => {
    if (hasNoMatchingObservations) {
      return "최근 7일 동안 이 규칙에 맞는 Observation이 없어 아직 비용을 계산할 수 없습니다. 맞는 Observation이 들어오면 평가합니다.";
    }
    if (hasOnlyUnavailableEstimates) {
      return "이 규칙을 켜면 비용이 들 수 있습니다. 계속할까요?";
    }
    return `최근 7일 동안 Observation ${compactNumberFormatter(matchingObservations, 1)}개가 이 규칙에 맞았습니다.`;
  })();

  return (
    <div className="flex flex-col gap-4">
      {descriptionAsTooltip ? (
        <div>
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-bold">예상 비용</p>
            <InfoTooltip label="예상 비용 설명">{description}</InfoTooltip>
          </div>
          <p className="text-muted-foreground text-sm">
            이 평가자를 자동으로 실행하기 전에 예상 비용을 확인하세요.
          </p>
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">{description}</p>
      )}

      {estimates.length > 0 ? (
        <>
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-bold">표본 비율</p>
              <InfoTooltip label="표본 비율 설명">
                조건에 맞는 Observation 중 평가할 비율입니다. 낮출수록 평가
                횟수와 비용이 줄어듭니다.
              </InfoTooltip>
            </div>
            <Slider
              min={SAMPLING_SLIDER_MIN}
              max={1}
              step={SAMPLING_SLIDER_STEP}
              value={[sampling]}
              showInput
              displayAsPercentage
              disabled={!onSamplingChange}
              onValueChange={(value) =>
                onSamplingChange?.(value[0] ?? sampling)
              }
            />
            <p className="text-muted-foreground text-xs">
              {estimates.length === 1 ? "이 평가자는" : "각 평가자는"} 조건에
              맞는 Observation {compactNumberFormatter(matchingObservations, 1)}
              개 중{" "}
              <span className="text-foreground font-bold tabular-nums">
                {compactNumberFormatter(sampledObservations, 1)}
              </span>
              개에 실행됩니다.
            </p>
          </div>

          <ActivationCostEstimateView estimates={estimates} />
        </>
      ) : null}

      {unavailableEstimateCount > 0 && !hasOnlyUnavailableEstimates ? (
        <p className="text-muted-foreground text-sm">
          다른 LLM 평가자 {unavailableEstimateCount}개는 예상 비용을 알 수
          없습니다.
        </p>
      ) : null}
    </div>
  );
}
