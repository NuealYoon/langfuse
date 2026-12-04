import { useId } from "react";
import { DecisionModelQuestionType } from "@langfuse/shared";
import {
  Gauge,
  Info,
  ListChecks,
  ToggleLeft,
  type IconComponent,
} from "@langfuse/icons";

import { IconButton } from "@/src/components/design-system/IconButton/IconButton";
import { Tooltip } from "@/src/components/design-system/Tooltip/Tooltip";
import { cn } from "@/src/utils/tailwind";

export const QUESTION_TYPE_COPY: Record<
  DecisionModelQuestionType,
  {
    label: string;
    icon: IconComponent;
    summary: string;
    writes: string;
    example: string;
    whenToUse: string;
  }
> = {
  [DecisionModelQuestionType.CHOICE]: {
    label: "고르기",
    icon: ListChecks,
    summary: "정해 둔 이름표 중 하나를 고릅니다.",
    writes: "분류 점수",
    example: "이 문의는 어느 팀이 맡아야 하나요?",
    whenToUse:
      "답이 순서가 없는 몇 가지 선택지 중 하나일 때 씁니다. 목록에 없는 입력이 있을 수 있으면 「기타」 선택지를 추가하세요.",
  },
  [DecisionModelQuestionType.SCORE]: {
    label: "점수",
    icon: Gauge,
    summary: "적어 둔 단계에 따라 매깁니다.",
    writes: "숫자 점수 (단계의 평균값)",
    example: "고객이 얼마나 답답해하나요?",
    whenToUse:
      "답을 단계로 나눠 적을 수 있을 때 씁니다. 정도보다 상황을 적으세요. 「조금 심각함」보다 「고장 났지만 다른 방법이 있음」이 낫습니다.",
  },
  [DecisionModelQuestionType.NOUL]: {
    label: "예 / 아니요",
    icon: ToggleLeft,
    summary: "문장이 참일 확률을 구합니다.",
    writes: "숫자 점수 (확률 0–1)",
    example: "이 메시지가 환불을 요청하나요?",
    whenToUse:
      "「예/아니요」로 갈리고 확률 자체가 쓸모 있을 때 씁니다. 조건을 정확히 적으세요. 0.5는 「중간」이 아니라 「판단하지 못함」입니다.",
  },
};

const ORDER: DecisionModelQuestionType[] = [
  DecisionModelQuestionType.CHOICE,
  DecisionModelQuestionType.SCORE,
  DecisionModelQuestionType.NOUL,
];

/**
 * Picks the question type. All three primitives stay visible with their
 * descriptor so the model's vocabulary is learned where it is used.
 */
export function QuestionTypeSelector({
  value,
  onValueChange,
  disabled = false,
}: {
  value: DecisionModelQuestionType;
  onValueChange: (value: DecisionModelQuestionType) => void;
  disabled?: boolean;
}) {
  const helpIdPrefix = useId();

  return (
    <div className="@container flex flex-col gap-1.5">
      <div
        role="radiogroup"
        aria-label="질문 종류"
        className="grid gap-2 @lg:grid-cols-3"
      >
        {ORDER.map((type) => {
          const copy = QUESTION_TYPE_COPY[type];
          const selected = type === value;
          const helpId = `${helpIdPrefix}-${type}`;
          const explanation = `남기는 점수: ${copy.writes}. ${copy.whenToUse}`;
          return (
            <div
              key={type}
              className={cn(
                "relative rounded-md border text-sm transition-colors",
                "hover:bg-muted/50",
                selected
                  ? "border-primary-accent bg-primary-accent/5 ring-primary-accent ring-1"
                  : "border-border",
                disabled && "opacity-60",
              )}
            >
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                aria-describedby={helpId}
                disabled={disabled}
                onClick={() => onValueChange(type)}
                className={cn(
                  "flex w-full flex-col gap-1 p-3 pr-10 text-left",
                  "focus-visible:ring-ring rounded-md focus-visible:ring-2 focus-visible:outline-hidden",
                  disabled && "cursor-not-allowed",
                )}
              >
                <span className="flex items-center gap-1.5 font-bold">
                  <copy.icon size="base" />
                  {copy.label}
                </span>
                <span className="text-muted-foreground">{copy.summary}</span>
                <span className="text-muted-foreground text-xs italic">
                  e.g. “{copy.example}”
                </span>
              </button>
              <div className="absolute top-2 right-1.5">
                <Tooltip label={explanation}>
                  {({ getTriggerProps }) => (
                    <IconButton
                      {...getTriggerProps()}
                      icon={Info}
                      label={`${copy.label} 설명`}
                      size="sm"
                      variant="ghost"
                      disabled={disabled}
                    />
                  )}
                </Tooltip>
              </div>
              <span id={helpId} className="sr-only">
                {explanation}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
