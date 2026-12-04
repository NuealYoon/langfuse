import { z } from "zod";
import {
  EvalOutputDataTypeSchema,
  EvalTemplateSourceCodeLanguage,
  EvalTemplateType,
  extractVariables,
  getCategoricalCategoryRuleViolations,
  getMinimumCategoricalCategoriesMessage,
  ScoreDataTypeEnum,
} from "@langfuse/shared";

const categoricalOptionSchema = z.object({
  value: z.string().trim().min(1, "분류 값을 입력하세요"),
});

export const templateFormSchema = z
  .object({
    name: z.string().min(1, "이름을 입력하세요"),
    type: z
      .enum([EvalTemplateType.LLM_AS_JUDGE, EvalTemplateType.CODE])
      .default(EvalTemplateType.LLM_AS_JUDGE),
    prompt: z
      .string()
      .optional()
      .refine((val) => {
        if (!val) return true;
        const variables = extractVariables(val);
        const matches = variables.map((variable) => {
          // check regex here
          if (variable.match(/^[A-Za-z_]+$/)) {
            return true;
          }
          return false;
        });
        return !matches.includes(false);
      }, "변수에는 영문자와 밑줄(_)만 쓸 수 있습니다"),

    variables: z.array(z.string().min(1, "변수는 한 글자 이상이어야 합니다")),
    sourceCode: z.string().optional(),
    sourceCodeLanguage: z
      .enum([
        EvalTemplateSourceCodeLanguage.PYTHON,
        EvalTemplateSourceCodeLanguage.TYPESCRIPT,
      ])
      .default(EvalTemplateSourceCodeLanguage.TYPESCRIPT),
    scoreDataType: EvalOutputDataTypeSchema.default(ScoreDataTypeEnum.NUMERIC),
    scoreDescription: z.string().optional(),
    reasoningDescription: z.string().optional(),
    categories: z.array(categoricalOptionSchema).default([]),
    shouldAllowMultipleMatches: z.boolean().default(false),
    shouldUseDefaultModel: z.boolean().default(true),
  })
  .superRefine((value, ctx) => {
    const isCodeType = value.type === EvalTemplateType.CODE;
    const isLlmType = value.type === EvalTemplateType.LLM_AS_JUDGE;
    const isCategorical = value.scoreDataType === ScoreDataTypeEnum.CATEGORICAL;

    // ═══════════════════════════════════════════════════════════
    // CODE type: requires source code
    // ═══════════════════════════════════════════════════════════
    if (isCodeType && !value.sourceCode?.trim()) {
      const languageLabel =
        value.sourceCodeLanguage === EvalTemplateSourceCodeLanguage.PYTHON
          ? "Python"
          : "TypeScript";
      ctx.addIssue({
        code: "custom",
        message: `${languageLabel} 코드를 입력하세요`,
        path: ["sourceCode"],
      });
    }

    // ═══════════════════════════════════════════════════════════
    // LLM type: requires prompt and output definitions
    // ═══════════════════════════════════════════════════════════
    if (isLlmType) {
      if (!value.prompt?.trim()) {
        ctx.addIssue({
          code: "custom",
          message: "Prompt를 입력하세요",
          path: ["prompt"],
        });
      }
      if (!value.reasoningDescription?.trim()) {
        ctx.addIssue({
          code: "custom",
          message: "점수 이유 Prompt를 입력하세요",
          path: ["reasoningDescription"],
        });
      }
      if (!value.scoreDescription?.trim()) {
        ctx.addIssue({
          code: "custom",
          message: "점수 출력 Prompt를 입력하세요",
          path: ["scoreDescription"],
        });
      }

      if (isCategorical) {
        const violations = getCategoricalCategoryRuleViolations(
          value.categories.map((c) => c.value),
        );
        for (const violation of violations) {
          ctx.addIssue({
            code: "custom",
            message:
              violation.type === "minimum_count"
                ? getMinimumCategoricalCategoriesMessage()
                : "분류는 서로 달라야 합니다",
            path:
              violation.type === "minimum_count"
                ? ["categories"]
                : ["categories", violation.index, "value"],
          });
        }
      }
    }
  });
