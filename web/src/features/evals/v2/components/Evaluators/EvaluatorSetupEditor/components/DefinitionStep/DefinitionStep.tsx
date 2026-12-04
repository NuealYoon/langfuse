import type { EvalTemplateType } from "@langfuse/shared";
import type { ReactNode } from "react";

import { EvaluationTypeConfiguration } from "@/src/features/evals/v2/components/Evaluators/EvaluationTypeConfiguration/EvaluationTypeConfiguration";
import { Stepper } from "@/src/components/design-system/Stepper/Stepper";

type DefinitionStepProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTypeChange: (type: EvalTemplateType) => void;
  isEditing: boolean;
} & DefinitionStepContent;

type DefinitionStepContent =
  | {
      type: "LLM_AS_JUDGE";
      typeConfiguration: ReactNode;
      promptEditor: ReactNode;
      scoreOutputEditor: ReactNode;
    }
  | {
      type: "CODE";
      typeConfiguration: ReactNode;
      codeEditor: ReactNode;
    }
  | {
      type: "DECISION_MODEL";
      typeConfiguration: ReactNode;
      questionsEditor: ReactNode;
    };

function DefinitionStepBody(props: DefinitionStepContent) {
  switch (props.type) {
    case "LLM_AS_JUDGE":
      return (
        <>
          {props.promptEditor}
          {props.scoreOutputEditor}
        </>
      );
    case "CODE":
      return props.codeEditor;
    case "DECISION_MODEL":
      return props.questionsEditor;
  }
}

export function DefinitionStep(props: DefinitionStepProps) {
  return (
    <Stepper
      number={1}
      title="평가 방법 정하기"
      tooltipText="글자 일치 · 정규식 · 형식 검사처럼 답이 정해진 것은 코드를 쓰세요. 도움이 되는지 · 말투 · 답변의 질처럼 판단이 필요한 것은 LLM을 쓰세요. 나올 답을 미리 알고 확률까지 빠르고 싸게 얻으려면 판정 모델을 쓰세요."
      open={props.open}
      onOpenChange={props.onOpenChange}
    >
      <EvaluationTypeConfiguration
        mode={props.type}
        onModeChange={props.onTypeChange}
        disabled={props.isEditing}
      >
        {props.typeConfiguration}
      </EvaluationTypeConfiguration>
      <DefinitionStepBody {...props} />
    </Stepper>
  );
}
