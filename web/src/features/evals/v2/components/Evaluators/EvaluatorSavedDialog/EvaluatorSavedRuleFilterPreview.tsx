import type { FilterState } from "@langfuse/shared";
import { AlertTriangle } from "@langfuse/icons";

import { Alert } from "@/src/components/design-system/Alert/Alert";
import { RuleFilterPills } from "@/src/features/evals/v2/components/Rules/RuleFilterPills/RuleFilterPills";

export function EvaluatorSavedRuleFilterPreview({
  filter,
  unsupportedReasons,
}: {
  filter: FilterState;
  unsupportedReasons: ReadonlyMap<number, string>;
}) {
  return (
    <div className="space-y-2">
      {unsupportedReasons.size > 0 ? (
        <Alert variant="warning" size="sm" icon={AlertTriangle}>
          <Alert.Title>일부 필터는 들어가지 않습니다</Alert.Title>
          <Alert.Description>
            표본 필터 {filter.length}개 중 {unsupportedReasons.size}개는
            시험에만 쓰여 이 규칙에 들어가지 않습니다.
          </Alert.Description>
        </Alert>
      ) : null}
      <RuleFilterPills
        filter={filter}
        display="search-bar"
        disabledReasons={unsupportedReasons}
      />
    </div>
  );
}
