import { type ChangeEvent } from "react";
import { Input } from "@/src/components/design-system/Input/Input";
import { SelectInput } from "@/src/components/design-system/SelectInput/SelectInput";
import { MultiSelectInput } from "@/src/components/design-system/MultiSelectInput/MultiSelectInput";
import { type ExperimentFilterDraft } from "./experimentFilterEditing";
import { type ExperimentFilterOptions } from "./experimentFilterTypes";

export function ExperimentFilterValueEditor({
  draft,
  options,
  onChange,
}: ExperimentFilterValueEditorProps) {
  function handleTextChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  if (draft.type === "stringOptions" || draft.type === "categoryOptions") {
    const values = Array.isArray(draft.value) ? draft.value : [];
    const offered =
      draft.type === "stringOptions"
        ? (options?.level ?? ["DEBUG", "DEFAULT", "WARNING", "ERROR"])
        : (options?.score_categories?.[draft.key] ?? []);
    return (
      <MultiSelectInput
        aria-label="필터 값"
        value={values}
        options={[...new Set([...offered, ...values])].map((value) => ({
          value,
          label: value,
        }))}
        onValueChange={onChange}
        placeholder="값을 고르세요"
        selectedLabel={values.join(", ")}
        searchPlaceholder="값 찾기"
        emptyMessage={
          options ? "이 점수에는 값이 없습니다" : "값을 불러오는 중…"
        }
      />
    );
  }
  if (draft.type === "booleanObject" || draft.type === "boolean")
    return (
      <SelectInput
        aria-label="필터 값"
        value={String(draft.value)}
        options={[
          { value: "true", label: "true" },
          { value: "false", label: "false" },
        ]}
        onValueChange={onChange}
        placeholder="값을 고르세요"
      />
    );
  return (
    <Input
      aria-label="필터 값"
      value={String(draft.value)}
      onChange={handleTextChange}
      placeholder="값"
      inputMode={draft.type === "numberObject" ? "decimal" : "text"}
    />
  );
}

type ExperimentFilterValueEditorProps = {
  draft: ExperimentFilterDraft;
  options: ExperimentFilterOptions | undefined;
  onChange: (value: ExperimentFilterDraft["value"]) => void;
};
