import { type EvalTemplateType, EvalTemplateTypeEnum } from "@langfuse/shared";
import { numberFormatter, usdFormatter } from "@/src/utils/numbers";

export function formatEvaluatorCostCalculation({
  matchingObservations,
  sampling,
  testRunCostUsd,
  estimatedCostUsd,
  evaluatorType,
  period = "week",
}: {
  matchingObservations: number;
  sampling: number;
  testRunCostUsd: number | null;
  estimatedCostUsd: number | null;
  evaluatorType: EvalTemplateType;
  period?: "week" | "selection";
}) {
  if (evaluatorType === EvalTemplateTypeEnum.CODE) {
    return {
      calculation: null,
      explanation: "코드 평가자는 LLM을 부르지 않아 모델 비용이 들지 않습니다.",
    };
  }

  const isSelection = period === "selection";
  const observations = isSelection
    ? `Observation ${numberFormatter(matchingObservations, 0)}개`
    : `조건에 맞는 Observation ${numberFormatter(matchingObservations, 0)}개`;
  const samplingRate = `표본 ${numberFormatter(sampling * 100, 0, 2)}%`;
  const periodLabel = isSelection ? "(이번 실행)" : "/ 주";
  const scope = isSelection
    ? "연결한 API 키에 드는 예상 비용입니다(Langfuse 비용이 아닙니다)."
    : "연결한 API 키에 드는 예상 비용입니다(Langfuse 비용이 아닙니다). 조건에 맞는 Observation은 최근 7일로 셉니다.";

  if (matchingObservations === 0) {
    return {
      calculation: `${observations} × ${samplingRate} ≈ ${usdFormatter(0, 2, 2)} ${periodLabel}`,
      explanation: scope,
    };
  }
  if (testRunCostUsd === null || estimatedCostUsd === null) {
    const window = isSelection ? "" : "최근 7일 동안 ";
    return {
      calculation: null,
      explanation: `${window}비용이 든 평가 Trace가 없고, 대신 해 본 시험 호출에서도 모델 비용을 알 수 없었습니다. 비용은 Langfuse가 아니라 연결한 API 키에 청구됩니다.`,
    };
  }

  return {
    calculation: `${observations} × ${samplingRate} × 평가 한 번에 ${usdFormatter(testRunCostUsd, 2, 6)} ≈ ${usdFormatter(estimatedCostUsd, 2, 2)} ${periodLabel}`,
    explanation: `${scope} 평가 한 번의 비용은 그 기간에 비용이 든 마지막 평가 Trace나 시험 호출로 계산합니다.`,
  };
}
