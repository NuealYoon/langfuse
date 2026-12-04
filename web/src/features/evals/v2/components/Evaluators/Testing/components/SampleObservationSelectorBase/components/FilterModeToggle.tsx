import { Braces, ListFilter } from "@langfuse/icons";

import { Tabs } from "@/src/components/design-system/Tabs/Tabs";
import type { EvaluatorFilterExperience } from "@/src/features/evals/v2/types/evaluatorFilterExperience";

export function FilterModeToggle({
  mode,
  onChange,
}: {
  mode: EvaluatorFilterExperience;
  onChange: (mode: EvaluatorFilterExperience) => void;
}) {
  return (
    <Tabs
      value={mode}
      onValueChange={(value) => onChange(value as EvaluatorFilterExperience)}
    >
      <Tabs.List variant="inset" size="md" aria-label="필터 편집 방식">
        <Tabs.Trigger value="query" icon={Braces} label="검색식" />
        <Tabs.Trigger value="builder" icon={ListFilter} label="고르기" />
      </Tabs.List>
    </Tabs>
  );
}
