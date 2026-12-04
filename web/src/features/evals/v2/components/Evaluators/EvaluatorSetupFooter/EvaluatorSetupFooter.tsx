import { useStore } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { applyFallbackDecisionModel } from "@/src/features/evals/v2/fns/evaluators/preferredDecisionModel";
import { prepareEvaluatorDraft } from "@/src/features/evals/v2/fns/evaluators/prepareEvaluatorDraft";
import type { JudgeModel } from "@/src/features/evals/v2/judgeModel";
import { getPromptMessagesValidationError } from "@/src/features/evals/v2/fns/promptMessages/hasInvalidSystemPromptMessage";
import { getScoreOutputValidation } from "@/src/features/evals/v2/fns/scoreOutput/getScoreOutputValidation";
import {
  selectHasValidModel,
  type EvaluatorSetupStore,
} from "@/src/features/evals/v2/store/evaluatorSetupStore/evaluatorSetupStore";
import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";
import { EvaluatorSetupFooterView } from "./EvaluatorSetupFooterView";

export function EvaluatorSetupFooter({
  store,
  initialSnapshot,
  isEditing,
  isSaving,
  nameAIAssistanceAvailable,
  codeValidation,
  fallbackDecisionModel,
  onClose,
  onSave,
}: {
  store: EvaluatorSetupStore;
  initialSnapshot: string;
  isEditing: boolean;
  isSaving: boolean;
  nameAIAssistanceAvailable: boolean;
  codeValidation: { isValid: boolean; isPending: boolean } | null;
  fallbackDecisionModel: JudgeModel | null;
  onClose: () => void;
  onSave: () => void;
}) {
  const {
    currentSnapshot,
    canSubmit,
    promptMessagesReason,
    scoreOutputReason,
    nameMissing,
    hasValidModel,
  } = useStore(
    store,
    useShallow((state) => {
      const draft = applyFallbackDecisionModel(state, fallbackDecisionModel);
      const { definition, mappings } = prepareEvaluatorDraft(draft);
      const hasCompleteMappings =
        state.type !== "LLM_AS_JUDGE" ||
        mappings.every(({ fieldState }) =>
          Boolean(fieldState.selectedColumnId),
        );

      return {
        currentSnapshot: JSON.stringify({
          name: state.name.trim(),
          description: state.description.trim() || null,
          definition: prepareEvaluatorDraft(state).definition,
        }),
        canSubmit: Boolean(definition) && hasCompleteMappings,
        promptMessagesReason:
          state.type === "LLM_AS_JUDGE"
            ? getPromptMessagesValidationError(state.promptMessages)
            : null,
        scoreOutputReason:
          state.type === "LLM_AS_JUDGE"
            ? getScoreOutputValidation(state.scoreOutput).reason
            : null,
        nameMissing: !state.name.trim(),
        hasValidModel:
          state.type === "DECISION_MODEL"
            ? Boolean(draft.selectedModel)
            : selectHasValidModel(state),
      };
    }),
  );
  const hasUnsavedChanges = currentSnapshot !== initialSnapshot;
  const disabledReason = (() => {
    if (nameMissing && !nameAIAssistanceAvailable) {
      return "저장하기 전에 평가자 이름을 입력하세요.";
    }
    if (promptMessagesReason) {
      return promptMessagesReason;
    }
    if (scoreOutputReason) {
      return scoreOutputReason;
    }
    if (
      codeValidation &&
      !codeValidation.isPending &&
      !codeValidation.isValid
    ) {
      return "저장하기 전에 코드 검사에서 나온 오류를 고치세요.";
    }
    return null;
  })();
  const saveDisabled =
    !canSubmit ||
    Boolean(
      codeValidation && (codeValidation.isPending || !codeValidation.isValid),
    ) ||
    (nameMissing && !nameAIAssistanceAvailable) ||
    (isEditing && !hasUnsavedChanges) ||
    isSaving;

  const sharedProps = {
    closeLabel: hasUnsavedChanges ? "취소" : "닫기",
    saveLabel: isEditing ? "바뀐 내용 저장" : "평가자 만들기",
    isSaving,
    saveDisabled,
    disabledReason,
    onClose,
    onSave,
  };

  if (isEditing) {
    return <EvaluatorSetupFooterView mode="edit" {...sharedProps} />;
  }

  return (
    <ConfirmationDialogController
      title="모델 없이 평가자를 만들까요?"
      text="모델을 정할 때까지 이 평가자는 실행되지 않습니다. 그래도 만들까요?"
      confirmLabel="그래도 만들기"
      variant="default"
      loading={isSaving}
      onConfirm={onSave}
    >
      {({ openDialog }) => (
        <EvaluatorSetupFooterView
          mode="create"
          {...sharedProps}
          onSave={hasValidModel ? onSave : openDialog}
        />
      )}
    </ConfirmationDialogController>
  );
}
