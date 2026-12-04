import type { ComponentProps } from "react";
import { useStore } from "zustand";

import { AIAssistedInput } from "@/src/components/ui/AIAssistedInput";
import { Stepper } from "@/src/components/design-system/Stepper/Stepper";
import type { RuleSetupStore } from "@/src/features/evals/v2/types/rules";

export function RuleNameStep({
  store,
  nameAIAssistance,
  onOpenChange,
}: {
  store: RuleSetupStore;
  nameAIAssistance: ComponentProps<typeof AIAssistedInput>["aiAssistance"];
  onOpenChange: (open: boolean) => void;
}) {
  const name = useStore(store, (state) => state.name);
  const setName = useStore(store, (state) => state.actions.setName);

  return (
    <Stepper
      number={3}
      title="규칙 이름 정하기"
      description="이 규칙이 무엇을 평가하는지 알 수 있는 이름을 정하세요."
      onOpenChange={onOpenChange}
    >
      <div className="max-w-xl space-y-2">
        <label htmlFor="evaluation-rule-name" className="text-sm font-bold">
          이름
        </label>
        <AIAssistedInput
          id="evaluation-rule-name"
          value={name}
          maxLength={200}
          placeholder={
            nameAIAssistance.state === "generating"
              ? "이름을 만드는 중…"
              : "규칙 이름"
          }
          onChange={(event) => setName(event.target.value)}
          aiAssistance={nameAIAssistance}
        />
      </div>
    </Stepper>
  );
}
