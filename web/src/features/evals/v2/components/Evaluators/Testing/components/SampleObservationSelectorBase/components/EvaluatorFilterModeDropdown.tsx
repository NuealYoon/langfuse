import { DropdownIndicator } from "@/src/components/design-system/DropdownIndicator/DropdownIndicator";
import { SelectDropdown } from "@/src/components/design-system/SelectDropdown/SelectDropdown";
import type { EvaluatorFilterExperience } from "@/src/features/evals/v2/types/evaluatorFilterExperience";

const FILTER_MODE_OPTIONS = [
  { value: "query", label: "검색식" },
  { value: "builder", label: "고르기" },
] as const satisfies ReadonlyArray<{
  value: EvaluatorFilterExperience;
  label: string;
}>;

const triggerClassName =
  "text-foreground hover:bg-accent focus-visible:ring-ring inline-flex items-center gap-1 rounded px-1.5 py-1 text-sm focus-visible:ring-2 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50";

/** Query or builder for the evaluator observation filter. */
export function EvaluatorFilterModeDropdown({
  mode,
  onChange,
}: {
  mode: EvaluatorFilterExperience;
  onChange: (mode: EvaluatorFilterExperience) => void;
}) {
  return (
    <SelectDropdown
      aria-label="필터 편집 방식"
      value={mode}
      options={FILTER_MODE_OPTIONS}
      onValueChange={onChange}
    >
      {({ getTriggerProps, selectedLabel }) => (
        <button {...getTriggerProps()} className={triggerClassName}>
          {selectedLabel}
          <DropdownIndicator />
        </button>
      )}
    </SelectDropdown>
  );
}
