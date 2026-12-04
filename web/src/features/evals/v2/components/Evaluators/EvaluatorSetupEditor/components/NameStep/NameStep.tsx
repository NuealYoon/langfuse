import type { ComponentProps } from "react";

import { AIAssistedInput } from "@/src/components/ui/AIAssistedInput";
import { Label } from "@/src/components/ui/label";
import { InfoTooltip } from "@/src/components/ui/InfoTooltip/InfoTooltip";
import { Stepper } from "@/src/components/design-system/Stepper/Stepper";

export function NameStep({
  step,
  variant,
  open,
  onOpenChange,
  name,
  onNameChange,
  description,
  onDescriptionChange,
  nameAIAssistance,
  descriptionAIAssistance,
}: {
  step: number;
  variant: "default" | "decisionModel";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  onNameChange: (name: string) => void;
  description: string;
  onDescriptionChange: (description: string) => void;
  nameAIAssistance: ComponentProps<typeof AIAssistedInput>["aiAssistance"];
  descriptionAIAssistance: ComponentProps<
    typeof AIAssistedInput
  >["aiAssistance"];
}) {
  return (
    <Stepper
      number={step}
      title="평가자 이름 정하기"
      open={open}
      onOpenChange={onOpenChange}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="evaluator-name" className="flex items-center gap-1.5">
            이름
            {variant === "default" ? (
              <InfoTooltip label="평가자 이름 설명">
                평가자 이름은 이 평가자가 매기는 점수의 이름으로도 쓰입니다.
              </InfoTooltip>
            ) : null}
          </Label>
          <AIAssistedInput
            id="evaluator-name"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            placeholder={
              nameAIAssistance.state === "generating"
                ? "이름을 만드는 중…"
                : "평가자 이름"
            }
            aiAssistance={nameAIAssistance}
          />
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="evaluator-description"
            className="flex items-center gap-1"
          >
            설명
            <span className="text-muted-foreground font-normal">(선택)</span>
          </Label>
          <AIAssistedInput
            id="evaluator-description"
            value={description}
            onChange={(event) => onDescriptionChange(event.target.value)}
            placeholder={
              descriptionAIAssistance.state === "generating"
                ? "설명을 만드는 중…"
                : "이 평가자가 무엇을 재는지 적으세요"
            }
            fieldName="description"
            aiAssistance={descriptionAIAssistance}
          />
        </div>
      </div>
    </Stepper>
  );
}
