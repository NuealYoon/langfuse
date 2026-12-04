import { EvalTemplateTypeEnum, type EvalTemplateType } from "@langfuse/shared";

/** Product wording for each evaluator type, shared by badges and filters. */
export function evaluatorTypeLabel(type: EvalTemplateType): string {
  switch (type) {
    case EvalTemplateTypeEnum.CODE:
      return "코드";
    case EvalTemplateTypeEnum.DECISION_MODEL:
      return "판정 모델";
    case EvalTemplateTypeEnum.LLM_AS_JUDGE:
      return "LLM-as-a-judge";
    case EvalTemplateTypeEnum.FACET:
      return "Facet";
  }
}
