import { useId } from "react";
import { DecisionModelQuestionType } from "@langfuse/shared";
import { Trash2 } from "@langfuse/icons";

import { Badge } from "@/src/components/design-system/Badge/Badge";
import { Button } from "@/src/components/ui/button";
import { InfoTooltip } from "@/src/components/ui/InfoTooltip/InfoTooltip";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { CollapsibleCard } from "@/src/features/evals/v2/components/CollapsibleCard/CollapsibleCard";
import { ChoiceOptionsEditor } from "@/src/features/evals/v2/components/Evaluators/DecisionModel/ChoiceOptionsEditor/ChoiceOptionsEditor";
import { NoulCriteriaEditor } from "@/src/features/evals/v2/components/Evaluators/DecisionModel/NoulCriteriaEditor/NoulCriteriaEditor";
import { OpenAIQuestionInstructions } from "@/src/features/evals/v2/components/Evaluators/DecisionModel/OpenAIQuestionInstructions/OpenAIQuestionInstructions";
import { QuestionInstructionsField } from "@/src/features/evals/v2/components/Evaluators/DecisionModel/QuestionInstructionsField/QuestionInstructionsField";
import {
  QUESTION_TYPE_COPY,
  QuestionTypeSelector,
} from "@/src/features/evals/v2/components/Evaluators/DecisionModel/QuestionTypeSelector/QuestionTypeSelector";
import { ScoreLevelsEditor } from "@/src/features/evals/v2/components/Evaluators/DecisionModel/ScoreLevelsEditor/ScoreLevelsEditor";
import {
  suggestScoreName,
  type DecisionModelQuestionDraft,
  type DecisionModelQuestionDraftErrors,
} from "@/src/features/evals/v2/types/decisionModel";
import { cn } from "@/src/utils/tailwind";

export type DecisionModelQuestionCardProps = {
  question: DecisionModelQuestionDraft;
  stateKeys: string[];
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onChange: (question: DecisionModelQuestionDraft) => void;
  onRemove: (() => void) | null;
  errors?: DecisionModelQuestionDraftErrors;
  /** OpenAI questions are plain text. Jev questions name state fields in backticks. */
  plainInstructions?: boolean;
};

function writesLine(question: DecisionModelQuestionDraft) {
  switch (question.type) {
    case DecisionModelQuestionType.CHOICE:
      return `이름표 ${question.options.length}개 중 하나를 분류 점수로 남깁니다.`;
    case DecisionModelQuestionType.SCORE:
      return `0부터 ${Math.max(question.levels.length - 1, 0)}까지의 숫자 점수를 남깁니다(단계의 평균값이라 단계 사이의 값도 나옵니다).`;
    case DecisionModelQuestionType.NOUL:
      return "0부터 1까지의 숫자 점수를 남깁니다. 답이 「예」일 확률입니다.";
  }
}

function CriteriaEditor({
  question,
  errors,
  onChange,
}: {
  question: DecisionModelQuestionDraft;
  errors: DecisionModelQuestionDraftErrors;
  onChange: (question: DecisionModelQuestionDraft) => void;
}) {
  switch (question.type) {
    case DecisionModelQuestionType.CHOICE:
      return (
        <ChoiceOptionsEditor
          options={question.options}
          onChange={(options) => onChange({ ...question, options })}
          error={errors.options}
        />
      );
    case DecisionModelQuestionType.SCORE:
      return (
        <ScoreLevelsEditor
          levels={question.levels}
          onChange={(levels) => onChange({ ...question, levels })}
          error={errors.levels}
        />
      );
    case DecisionModelQuestionType.NOUL:
      return (
        <NoulCriteriaEditor
          criteria={question.criteria}
          onChange={(criteria) => onChange({ ...question, criteria })}
        />
      );
  }
}

/**
 * One question of a decision-model evaluator. Collapses to a one-line summary
 * so a long list stays scannable; expanded it walks type → question →
 * criteria → score name, top to bottom.
 */
export function DecisionModelQuestionCard({
  question,
  stateKeys,
  expanded,
  onExpandedChange,
  onChange,
  onRemove,
  errors = {},
  plainInstructions = false,
}: DecisionModelQuestionCardProps) {
  const id = useId();
  const copy = QUESTION_TYPE_COPY[question.type];
  const hasErrors = Object.values(errors).some(Boolean);
  const summary = question.instructions.trim() || "제목 없는 질문";

  return (
    <CollapsibleCard
      open={expanded}
      onOpenChange={onExpandedChange}
      disabled={false}
      triggerTitle={expanded ? "질문 접기" : "질문 펼치기"}
      header={
        <span className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-baseline gap-x-1">
          <Badge
            color={question.scoreName.trim() ? "filled" : "warning"}
            text={question.scoreName.trim() || "점수 이름 없음"}
          />
          <span
            className={cn(
              "truncate pl-1 leading-none",
              !question.instructions.trim() && "text-muted-foreground italic",
            )}
            title={summary}
          >
            {summary}
          </span>
          {hasErrors ? <Badge color="error" text="확인 필요" /> : null}
        </span>
      }
      actions={
        <span className="flex shrink-0 items-center pr-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="hover:text-destructive"
            disabled={!onRemove}
            onClick={onRemove ?? undefined}
            title={onRemove ? "질문 빼기" : "질문이 하나 이상 필요합니다"}
          >
            <Trash2 size="sm" color="default" />
          </Button>
        </span>
      }
    >
      <div className="flex flex-col gap-5 p-4">
        <div className="flex flex-col gap-1.5">
          <Label className="flex items-center gap-1.5">
            종류
            <InfoTooltip label="질문 종류 설명">
              「고르기」는 정해 둔 이름표 중 하나를 고릅니다. 「점수」는 적어 둔
              단계에 따라 매깁니다. 「예/아니요」는 문장이 참일 확률을
              돌려줍니다. 코드에서 바로 쓰기 좋은 것을 고르세요.
            </InfoTooltip>
          </Label>
          <QuestionTypeSelector
            value={question.type}
            onValueChange={(type) => onChange({ ...question, type })}
          />
        </div>

        {plainInstructions ? (
          <OpenAIQuestionInstructions
            value={question.instructions}
            onChange={(instructions) =>
              onChange({
                ...question,
                instructions,
                scoreName:
                  question.scoreName === "" ||
                  question.scoreName === suggestScoreName(question.instructions)
                    ? suggestScoreName(instructions)
                    : question.scoreName,
              })
            }
            placeholder={copy.example}
            error={errors.instructions}
          />
        ) : (
          <QuestionInstructionsField
            value={question.instructions}
            onChange={(instructions) =>
              onChange({
                ...question,
                instructions,
                scoreName:
                  question.scoreName === "" ||
                  question.scoreName === suggestScoreName(question.instructions)
                    ? suggestScoreName(instructions)
                    : question.scoreName,
              })
            }
            stateKeys={stateKeys}
            placeholder={copy.example}
            error={errors.instructions}
          />
        )}

        <CriteriaEditor
          question={question}
          errors={errors}
          onChange={onChange}
        />

        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor={`${id}-score-name`}
            className="flex items-center gap-1.5"
          >
            점수 이름
            <InfoTooltip label="점수 이름 설명">
              질문마다 이 이름으로 점수를 따로 남깁니다. 이름을 바꾸면 새 점수로
              다시 쌓이니 되도록 바꾸지 마세요.
            </InfoTooltip>
          </Label>
          <div className="flex flex-wrap items-center gap-3">
            <Input
              id={`${id}-score-name`}
              value={question.scoreName}
              onChange={(event) =>
                onChange({ ...question, scoreName: event.target.value })
              }
              placeholder="예: refund_requested"
              aria-invalid={Boolean(errors.scoreName)}
              className={cn(
                "max-w-xs font-mono",
                errors.scoreName && "border-destructive",
              )}
            />
            <span className="text-muted-foreground text-xs">
              {writesLine(question)}
            </span>
          </div>
          {errors.scoreName ? (
            <p className="text-destructive text-xs">{errors.scoreName}</p>
          ) : null}
        </div>
      </div>
    </CollapsibleCard>
  );
}
