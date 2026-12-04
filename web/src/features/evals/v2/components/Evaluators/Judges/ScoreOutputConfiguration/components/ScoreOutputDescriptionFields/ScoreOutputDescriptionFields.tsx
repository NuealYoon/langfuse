import { useState } from "react";
import { ChevronDown } from "@langfuse/icons";

import { Label } from "@/src/components/ui/label";
import { Textarea } from "@/src/components/ui/textarea";
import { InfoTooltip } from "@/src/components/ui/InfoTooltip/InfoTooltip";
import { cn } from "@/src/utils/tailwind";
import {
  DEFAULT_REASONING_DESCRIPTION,
  DEFAULT_SCORE_DESCRIPTION,
} from "@/src/features/evals/v2/scoreOutputDefaults";

function DescriptionLabel({
  children,
  tooltip,
  disabled,
}: {
  children: string;
  tooltip: string;
  disabled: boolean;
}) {
  return (
    <Label className="flex items-center gap-1.5">
      {children}
      <span className="text-muted-foreground font-regular">(선택)</span>
      {!disabled ? (
        <InfoTooltip label={`${children} 안내`}>{tooltip}</InfoTooltip>
      ) : null}
    </Label>
  );
}

export function ScoreOutputDescriptionFields({
  scoreDescription,
  reasoningDescription,
  onScoreDescriptionChange,
  onReasoningDescriptionChange,
  disabled,
  defaultAdvancedOpen = false,
}: {
  scoreDescription: string;
  reasoningDescription: string;
  onScoreDescriptionChange: (value: string) => void;
  onReasoningDescriptionChange: (value: string) => void;
  disabled: boolean;
  defaultAdvancedOpen?: boolean;
}) {
  const [advancedOpen, setAdvancedOpen] = useState(defaultAdvancedOpen);

  return (
    <div className="grid grid-cols-[1rem_minmax(0,1fr)] gap-x-1.5">
      <button
        type="button"
        className="col-span-2 flex w-fit items-center gap-1.5 text-sm font-bold"
        aria-expanded={advancedOpen}
        onClick={() => setAdvancedOpen((current) => !current)}
      >
        <ChevronDown
          size="base"
          color="tertiary"
          __rawClassName={cn(
            "translate-y-px transition-transform",
            !advancedOpen && "-rotate-90",
          )}
        />
        고급
      </button>

      {advancedOpen ? (
        <div className="col-start-2 mt-4 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <DescriptionLabel
              tooltip="점수에 무엇을 담을지 평가 모델에 알려 줍니다."
              disabled={disabled}
            >
              점수 설명
            </DescriptionLabel>
            <Textarea
              className="min-h-16"
              placeholder={DEFAULT_SCORE_DESCRIPTION}
              value={scoreDescription}
              disabled={disabled}
              onChange={(event) => onScoreDescriptionChange(event.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <DescriptionLabel
              tooltip="이유에 무엇을 적을지 평가 모델에 알려 줍니다."
              disabled={disabled}
            >
              이유 설명
            </DescriptionLabel>
            <Textarea
              className="min-h-16"
              placeholder={DEFAULT_REASONING_DESCRIPTION}
              value={reasoningDescription}
              disabled={disabled}
              onChange={(event) =>
                onReasoningDescriptionChange(event.target.value)
              }
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
