import { type EvalTemplateType, EvalTemplateTypeEnum } from "@langfuse/shared";
import { InfoTooltip } from "@/src/components/ui/InfoTooltip/InfoTooltip";
import { Skeleton } from "@/src/components/ui/skeleton";
import { Slider } from "@/src/components/ui/Slider";
import {
  SAMPLING_SLIDER_MIN,
  SAMPLING_SLIDER_STEP,
} from "@/src/features/evals/v2/constants/ruleSampling";
import { EvaluatorCostCalculationTooltipContent } from "@/src/features/evals/v2/components/EvaluatorCostCalculationTooltipContent/EvaluatorCostCalculationTooltipContent";
import type { ActivationEstimate } from "@/src/features/evals/v2/fns/requestRuleActivation";
import { formatEvaluatorCostCalculation } from "@/src/features/evals/v2/fns/formatEvaluatorCostCalculation";
import { compactNumberFormatter, usdFormatter } from "@/src/utils/numbers";

export function EvaluatorSavedCostSummary({
  estimates,
  unavailableEstimateCount,
  matchingObservations,
  sampling,
  isEstimating,
  onSamplingChange,
  evaluatorType,
  backfill,
}: {
  estimates: ActivationEstimate[];
  unavailableEstimateCount: number;
  matchingObservations: number;
  sampling: number;
  isEstimating: boolean;
  onSamplingChange: ((sampling: number) => void) | null;
  evaluatorType: EvalTemplateType;
  backfill:
    | { enabled: false }
    | {
        enabled: true;
        matchingObservations: number;
        maxItems: number;
        testRunCostUsd: number | null;
        isEstimating: boolean;
      };
}) {
  const estimate = estimates[0];
  const sampledObservations = Math.round(matchingObservations * sampling);
  const estimatedCostUsd = (() => {
    if (matchingObservations === 0) {
      return 0;
    }
    if (estimate) {
      return estimate.matchingObservations * sampling * estimate.testRunCostUsd;
    }
    return null;
  })();
  const backfillObservationCount = backfill.enabled
    ? Math.min(backfill.matchingObservations, backfill.maxItems)
    : 0;
  const backfillTestRunCostUsd = backfill.enabled
    ? backfill.testRunCostUsd
    : null;
  const backfillEstimatedCostUsd =
    backfillTestRunCostUsd === null
      ? null
      : backfillObservationCount * sampling * backfillTestRunCostUsd;

  return (
    <div className="space-y-5">
      <section className="space-y-2">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-bold">표본 뽑기</h3>
          {!onSamplingChange ? (
            <InfoTooltip label="표본 뽑기는 고른 규칙을 따릅니다">
              표본 비율은 고른 규칙을 따릅니다. 규칙에서 바로 고칠 수 있습니다.
            </InfoTooltip>
          ) : null}
        </div>
        <Slider
          min={SAMPLING_SLIDER_MIN}
          max={1}
          step={SAMPLING_SLIDER_STEP}
          value={[sampling]}
          showInput
          displayAsPercentage
          disabled={!onSamplingChange}
          onValueChange={(value) => onSamplingChange?.(value[0] ?? sampling)}
        />
      </section>

      {evaluatorType === EvalTemplateTypeEnum.CODE ? (
        <section>
          <h3 className="text-sm font-bold">조건에 맞는 것</h3>
          {isEstimating ? (
            <div className="mt-2 space-y-2">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          ) : (
            <>
              <p className="mt-1 font-mono text-base font-bold tabular-nums">
                주 {compactNumberFormatter(matchingObservations, 1)}개
              </p>
              <p className="text-muted-foreground text-xs tabular-nums">
                표본 {compactNumberFormatter(sampledObservations, 1)}개
              </p>
            </>
          )}
        </section>
      ) : null}

      {evaluatorType !== EvalTemplateTypeEnum.CODE ? (
        <section className="border-t pt-4">
          {isEstimating ? (
            <div className="space-y-2">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-3 w-20" />
            </div>
          ) : (
            <>
              <p className="text-muted-foreground mb-1 font-mono text-[10px] tracking-wider uppercase">
                되풀이
              </p>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-lg font-bold tabular-nums">
                  {estimatedCostUsd === null
                    ? "알 수 없음"
                    : `≈ ${usdFormatter(estimatedCostUsd, 2, 2)}`}
                </span>
                <InfoTooltip label="LLM 예상 비용 계산 방법">
                  <EvaluatorCostCalculationTooltipContent
                    {...formatEvaluatorCostCalculation({
                      matchingObservations,
                      sampling,
                      testRunCostUsd: estimate?.testRunCostUsd ?? null,
                      estimatedCostUsd,
                      evaluatorType,
                    })}
                  />
                </InfoTooltip>
              </div>
              <p className="text-muted-foreground text-xs">
                주마다 드는 LLM 예상 비용
              </p>
              {unavailableEstimateCount > 0 ? (
                <p className="text-muted-foreground mt-2 text-xs">
                  비용이 든 최근 평가 Trace도, 성공한 시험 실행도 없습니다.
                </p>
              ) : null}
            </>
          )}
        </section>
      ) : null}

      {evaluatorType !== EvalTemplateTypeEnum.CODE && backfill.enabled ? (
        <section className="border-t pt-4">
          {backfill.isEstimating ? (
            <div className="space-y-2">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-3 w-20" />
            </div>
          ) : (
            <>
              <p className="text-muted-foreground mb-1 font-mono text-[10px] tracking-wider uppercase">
                지난 Observation 한 번 평가
              </p>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-lg font-bold tabular-nums">
                  {backfillEstimatedCostUsd !== null
                    ? `≈ ${usdFormatter(backfillEstimatedCostUsd, 2, 2)}`
                    : "알 수 없음"}
                </span>
                <InfoTooltip label="지난 Observation 평가 예상 비용 계산 방법">
                  <EvaluatorCostCalculationTooltipContent
                    {...formatEvaluatorCostCalculation({
                      matchingObservations: backfillObservationCount,
                      sampling,
                      testRunCostUsd: backfillTestRunCostUsd,
                      estimatedCostUsd: backfillEstimatedCostUsd,
                      evaluatorType,
                      period: "selection",
                    })}
                  />
                </InfoTooltip>
              </div>
              <p className="text-muted-foreground text-xs">
                한 번 드는 LLM 예상 비용
              </p>
            </>
          )}
        </section>
      ) : null}
    </div>
  );
}
