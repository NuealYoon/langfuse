import { useForm } from "react-hook-form";
import { type FilterState } from "@langfuse/shared";
import { Input } from "@/src/components/design-system/Input/Input";
import { Button } from "@/src/components/design-system/Button/Button";
import {
  completeExperimentFilter,
  newExperimentFilterDraft,
} from "./experimentFilterEditing";
import { type MetadataFilterColumn } from "./experimentFilterTypes";

export function ExperimentFilterMetadataForm({
  column,
  onAdd,
  onCancel,
}: ExperimentFilterMetadataFormProps) {
  const form = useForm<{ key: string }>({ defaultValues: { key: "" } });
  const key = form.watch("key");
  const filter = completeMetadataFilter(column, key);

  function handleAdd(values: { key: string }) {
    const completed = completeMetadataFilter(column, values.key);
    if (!completed) return;
    form.reset({ key: "" });
    onAdd(completed);
  }

  function handleCancel() {
    form.reset({ key: "" });
    onCancel();
  }

  const handleSubmit = form.handleSubmit(handleAdd);

  return (
    <form
      className="ph-no-capture flex flex-col gap-3"
      aria-label="덧붙인 정보 필터 추가"
      onSubmit={handleSubmit}
    >
      <span className="text-sm font-bold">
        {column === "itemMetadata" ? "항목의 덧붙인 정보" : "덧붙인 정보"}
      </span>
      <p className="text-muted-foreground text-xs">키 있음 · 모든 평가 실행</p>
      <Input
        aria-label="덧붙인 정보의 키"
        placeholder="덧붙인 정보의 키"
        {...form.register("key")}
        autoFocus
      />
      <div className="flex justify-end gap-2">
        <Button text="취소" variant="ghost" size="sm" onClick={handleCancel} />
        <Button text="필터 추가" type="submit" size="sm" disabled={!filter} />
      </div>
    </form>
  );
}

function completeMetadataFilter(column: MetadataFilterColumn, key: string) {
  return completeExperimentFilter({
    ...newExperimentFilterDraft(column),
    operator: "is set",
    key,
  });
}

type ExperimentFilterMetadataFormProps = {
  column: MetadataFilterColumn;
  onAdd: (filter: FilterState[number]) => void;
  onCancel: () => void;
};
