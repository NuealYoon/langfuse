import { DECISION_MODEL_LIMITS } from "@langfuse/shared";
import { Trash2 } from "@langfuse/icons";

import { TextActionButton } from "@/src/components/TextActionButton/TextActionButton";
import { Button } from "@/src/components/ui/button";
import { InfoTooltip } from "@/src/components/ui/InfoTooltip/InfoTooltip";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { SortableList } from "@/src/components/design-system/SortableList/SortableList";
import { moveItem } from "@/src/features/evals/v2/fns/moveItem";

export type ScoreLevelDraft = { description: string };

function levelPlaceholder(index: number, count: number) {
  if (index === 0) return "가장 낮은 단계. 예: 차분하게 사실만 말함";
  if (index === count - 1) {
    return "가장 높은 단계. 예: 매우 화가 났거나 떠나겠다고 함";
  }
  return "이 단계를 설명하세요";
}

/**
 * Ordered score levels, low to high. The position is the level number. The
 * description is what the model reads. The stored score is that position.
 */
export function ScoreLevelsEditor({
  levels,
  onChange,
  error,
}: {
  levels: ScoreLevelDraft[];
  onChange: (levels: ScoreLevelDraft[]) => void;
  error?: string;
}) {
  const update = (index: number, patch: Partial<ScoreLevelDraft>) =>
    onChange(
      levels.map((level, i) => (i === index ? { ...level, ...patch } : level)),
    );
  const remove = (index: number) =>
    onChange(levels.filter((_, i) => i !== index));
  const canRemove = levels.length > DECISION_MODEL_LIMITS.minScoreLevels;

  return (
    <div className="flex flex-col gap-2">
      <Label className="flex items-baseline gap-1.5">
        단계 (낮은 것부터)
        <span className="inline-flex self-center">
          <InfoTooltip label="단계 설명">
            단계 하나가 눈금 하나입니다. 모델은 단계마다 자료와 맞는지 따로 보고
            그 사이의 위치를 돌려줍니다. 그래서 정도(「조금 심각함」)보다
            상황(「고장 났지만 다른 방법이 있음」)을 적으세요. 2~10단계를 쓸 수
            있고 끌어서 순서를 바꿉니다.
          </InfoTooltip>
        </span>
        <span className="text-muted-foreground text-xs leading-none font-normal">
          {levels.length} / {DECISION_MODEL_LIMITS.maxScoreLevels}
        </span>
      </Label>
      <SortableList
        items={levels}
        getId={(_level, index) => `level-${index}`}
        getLabel={(_level, index) => `단계 ${index}`}
        onReorder={(from, to) => onChange(moveItem(levels, from, to))}
        renderItem={(level, index) => (
          <div className="grid grid-cols-[2rem_1fr_auto] items-center gap-2">
            <span
              className="bg-muted text-muted-foreground flex h-8 w-8 items-center justify-center rounded-md font-mono text-xs"
              aria-hidden="true"
            >
              {index}
            </span>
            <Input
              value={level.description}
              onChange={(event) =>
                update(index, { description: event.target.value })
              }
              placeholder={levelPlaceholder(index, levels.length)}
              aria-label={`단계 ${index} 설명`}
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
                  ? "단계 빼기"
                  : `단계는 ${DECISION_MODEL_LIMITS.minScoreLevels}개 이상이어야 합니다`
              }
            >
              <Trash2 size="sm" color="default" />
            </Button>
          </div>
        )}
      />
      <div className="flex items-center gap-1.5">
        <TextActionButton
          text="단계 추가"
          disabled={levels.length >= DECISION_MODEL_LIMITS.maxScoreLevels}
          onClick={() => onChange([...levels, { description: "" }])}
        />
        <InfoTooltip label="점수 설명">
          점수는 단계 번호를 확률로 따져 평균한 값이라 0부터{" "}
          {Math.max(levels.length - 1, 0)}까지의 소수가 나올 수 있습니다.
        </InfoTooltip>
      </div>
      {error ? <p className="text-destructive text-xs">{error}</p> : null}
    </div>
  );
}
