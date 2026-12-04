import { DECISION_MODEL_LIMITS } from "@langfuse/shared";
import { Trash2 } from "@langfuse/icons";

import { TextActionButton } from "@/src/components/TextActionButton/TextActionButton";
import { Button } from "@/src/components/ui/button";
import { InfoTooltip } from "@/src/components/ui/InfoTooltip/InfoTooltip";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { SortableList } from "@/src/components/design-system/SortableList/SortableList";
import { moveItem } from "@/src/features/evals/v2/fns/moveItem";

export type ChoiceOptionDraft = { value: string; description: string };

/**
 * Options of a Choice question, one row each with the label and its
 * description side by side: descriptions sharpen the boundary between options,
 * so they stay visible rather than behind a popover.
 */
export function ChoiceOptionsEditor({
  options,
  onChange,
  error,
}: {
  options: ChoiceOptionDraft[];
  onChange: (options: ChoiceOptionDraft[]) => void;
  error?: string;
}) {
  const update = (index: number, next: Partial<ChoiceOptionDraft>) =>
    onChange(
      options.map((option, i) =>
        i === index ? { ...option, ...next } : option,
      ),
    );
  const remove = (index: number) =>
    onChange(options.filter((_, i) => i !== index));
  const canRemove = options.length > DECISION_MODEL_LIMITS.minChoiceOptions;

  return (
    <div className="flex flex-col gap-2">
      <Label className="flex items-baseline gap-1.5">
        선택지
        <span className="inline-flex self-center">
          <InfoTooltip label="선택지 설명">
            선택지마다 이름표를 하나씩 적습니다. 짧은 설명을 붙이면 선택지끼리
            더 잘 구분됩니다. 목록에 없는 입력이 있을 수 있으면 「기타」
            선택지를 추가하세요.
          </InfoTooltip>
        </span>
        {options.length >= 240 ? (
          <span className="text-muted-foreground text-xs leading-none font-normal">
            {options.length} / {DECISION_MODEL_LIMITS.maxChoiceOptions}
          </span>
        ) : null}
      </Label>
      <SortableList
        items={options}
        getId={(_option, index) => `option-${index}`}
        getLabel={(option, index) => option.value || `선택지 ${index + 1}`}
        onReorder={(from, to) => onChange(moveItem(options, from, to))}
        renderItem={(option, index) => (
          <div className="grid grid-cols-[minmax(8rem,1fr)_2fr_auto] items-center gap-2">
            <Input
              value={option.value}
              onChange={(event) => update(index, { value: event.target.value })}
              placeholder="이름표"
              aria-label={`선택지 ${index + 1} 이름표`}
              className="font-mono"
            />
            <Input
              value={option.description}
              onChange={(event) =>
                update(index, { description: event.target.value })
              }
              placeholder="이 선택지에 들어가는 것 (선택)"
              aria-label={`선택지 ${index + 1} 설명`}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="hover:text-destructive"
              disabled={!canRemove}
              onClick={() => remove(index)}
              title={
                canRemove
                  ? "선택지 빼기"
                  : `선택지는 ${DECISION_MODEL_LIMITS.minChoiceOptions}개 이상이어야 합니다`
              }
            >
              <Trash2 size="sm" color="default" />
            </Button>
          </div>
        )}
      />
      <TextActionButton
        text="선택지 추가"
        disabled={options.length >= DECISION_MODEL_LIMITS.maxChoiceOptions}
        onClick={() => onChange([...options, { value: "", description: "" }])}
      />
      {error ? <p className="text-destructive text-xs">{error}</p> : null}
    </div>
  );
}
