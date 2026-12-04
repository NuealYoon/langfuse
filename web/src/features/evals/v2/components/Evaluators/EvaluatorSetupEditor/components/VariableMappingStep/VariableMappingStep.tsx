import type { ReactNode } from "react";

import { Stepper } from "@/src/components/design-system/Stepper/Stepper";

const COPY = {
  variables: {
    title: "변수를 데이터에 연결하기",
  },
  state: {
    title: "모델에 보낼 자료 정하기",
  },
} as const;

export function VariableMappingStep({
  open,
  onOpenChange,
  mappingEditor,
  variant = "variables",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mappingEditor: ReactNode;
  /** Prompt variables of an LLM judge, or the state of a decision model. */
  variant?: keyof typeof COPY;
}) {
  return (
    <Stepper
      number={2}
      title={COPY[variant].title}
      open={open}
      onOpenChange={onOpenChange}
    >
      {mappingEditor}
    </Stepper>
  );
}
