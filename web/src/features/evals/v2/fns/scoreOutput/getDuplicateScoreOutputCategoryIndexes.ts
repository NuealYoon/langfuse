import { getCategoricalCategoryRuleViolations } from "@langfuse/shared";

export const DUPLICATE_CATEGORY_NAMES_MESSAGE =
  "분류 이름은 서로 달라야 합니다.";

export function getDuplicateScoreOutputCategoryIndexes(categories: string[]) {
  return getCategoricalCategoryRuleViolations(categories).flatMap((violation) =>
    violation.type === "duplicate_value" && categories[violation.index]?.trim()
      ? [violation.index]
      : [],
  );
}
