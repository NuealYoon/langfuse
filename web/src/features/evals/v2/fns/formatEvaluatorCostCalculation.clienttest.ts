import { describe, expect, it } from "vitest";
import { EvalTemplateTypeEnum } from "@langfuse/shared";

import { formatEvaluatorCostCalculation } from "./formatEvaluatorCostCalculation";

describe("formatEvaluatorCostCalculation", () => {
  it("shows the individual inputs and weekly result", () => {
    expect(
      formatEvaluatorCostCalculation({
        matchingObservations: 1_840,
        sampling: 0.4,
        testRunCostUsd: 0.001,
        estimatedCostUsd: 0.736,
        evaluatorType: EvalTemplateTypeEnum.LLM_AS_JUDGE,
      }),
    ).toEqual({
      calculation:
        "조건에 맞는 Observation 1,840개 × 표본 40% × 평가 한 번에 $0.001 ≈ $0.74 / 주",
      explanation:
        "연결한 API 키에 드는 예상 비용입니다(Langfuse 비용이 아닙니다). 조건에 맞는 Observation은 최근 7일로 셉니다. 평가 한 번의 비용은 그 기간에 비용이 든 마지막 평가 Trace나 시험 호출로 계산합니다.",
    });
  });

  it("explains when neither a recent trace nor fallback test provides a cost", () => {
    expect(
      formatEvaluatorCostCalculation({
        matchingObservations: 318,
        sampling: 0.25,
        testRunCostUsd: null,
        estimatedCostUsd: null,
        evaluatorType: EvalTemplateTypeEnum.LLM_AS_JUDGE,
      }),
    ).toEqual({
      calculation: null,
      explanation:
        "최근 7일 동안 비용이 든 평가 Trace가 없고, 대신 해 본 시험 호출에서도 모델 비용을 알 수 없었습니다. 비용은 Langfuse가 아니라 연결한 API 키에 청구됩니다.",
    });
  });

  it("shows zero cost when no observations match", () => {
    expect(
      formatEvaluatorCostCalculation({
        matchingObservations: 0,
        sampling: 1,
        testRunCostUsd: null,
        estimatedCostUsd: 0,
        evaluatorType: EvalTemplateTypeEnum.LLM_AS_JUDGE,
      }),
    ).toEqual({
      calculation: "조건에 맞는 Observation 0개 × 표본 100% ≈ $0.00 / 주",
      explanation:
        "연결한 API 키에 드는 예상 비용입니다(Langfuse 비용이 아닙니다). 조건에 맞는 Observation은 최근 7일로 셉니다.",
    });
  });

  it("explains why code evaluators have no model-provider cost", () => {
    expect(
      formatEvaluatorCostCalculation({
        matchingObservations: 318,
        sampling: 0.25,
        testRunCostUsd: 0,
        estimatedCostUsd: 0,
        evaluatorType: EvalTemplateTypeEnum.CODE,
      }),
    ).toEqual({
      calculation: null,
      explanation: "코드 평가자는 LLM을 부르지 않아 모델 비용이 들지 않습니다.",
    });
  });

  it("does not claim a 7-day window when a selection has no priced test", () => {
    expect(
      formatEvaluatorCostCalculation({
        matchingObservations: 3,
        sampling: 1,
        testRunCostUsd: null,
        estimatedCostUsd: null,
        evaluatorType: EvalTemplateTypeEnum.LLM_AS_JUDGE,
        period: "selection",
      }),
    ).toEqual({
      calculation: null,
      explanation:
        "비용이 든 평가 Trace가 없고, 대신 해 본 시험 호출에서도 모델 비용을 알 수 없었습니다. 비용은 Langfuse가 아니라 연결한 API 키에 청구됩니다.",
    });
  });

  it("describes a one-shot selection instead of a weekly total", () => {
    expect(
      formatEvaluatorCostCalculation({
        matchingObservations: 12,
        sampling: 1,
        testRunCostUsd: 0.01,
        estimatedCostUsd: 0.12,
        evaluatorType: EvalTemplateTypeEnum.LLM_AS_JUDGE,
        period: "selection",
      }),
    ).toEqual({
      calculation:
        "Observation 12개 × 표본 100% × 평가 한 번에 $0.01 ≈ $0.12 (이번 실행)",
      explanation:
        "연결한 API 키에 드는 예상 비용입니다(Langfuse 비용이 아닙니다). 평가 한 번의 비용은 그 기간에 비용이 든 마지막 평가 Trace나 시험 호출로 계산합니다.",
    });
  });
});
