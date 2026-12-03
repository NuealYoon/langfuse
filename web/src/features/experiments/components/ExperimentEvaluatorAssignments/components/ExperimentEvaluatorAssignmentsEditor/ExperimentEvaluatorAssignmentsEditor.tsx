import { forwardRef, useImperativeHandle, useState } from "react";
import { useStore } from "zustand";

import { Button } from "@/src/components/ui/button";
import {
  createRuleSetupStore,
  isRuleDraftDirty,
} from "@/src/features/evals/v2/stores/createRuleSetupStore";
import { EvaluatorAssignmentsEditor } from "@/src/features/evals/v2/components/Rules/EvaluatorAssignmentsEditor/EvaluatorAssignmentsEditor";
import type {
  RuleDraft,
  RuleEvaluatorOption,
} from "@/src/features/evals/v2/types/rules";
import type { ExperimentEvaluatorAssignmentsHandle } from "@/src/features/experiments/components/ExperimentEvaluatorAssignments/types/experimentEvaluatorAssignmentsHandle";

export const ExperimentEvaluatorAssignmentsEditor = forwardRef<
  ExperimentEvaluatorAssignmentsHandle,
  {
    evaluatorOptions: RuleEvaluatorOption[];
    initialAssignments: RuleDraft["assignments"];
    sampleObject: Record<string, unknown> | null;
    unvalidatedSourceColumnIds?: string[];
    search: string;
    onSearchChange: (value: string) => void;
    onSaveAssignments: (assignments: RuleDraft["assignments"]) => Promise<void>;
    disabled?: boolean;
    showSaveButton?: boolean;
  }
>(function ExperimentEvaluatorAssignmentsEditor(
  {
    evaluatorOptions,
    initialAssignments,
    sampleObject,
    unvalidatedSourceColumnIds,
    search,
    onSearchChange,
    onSaveAssignments,
    disabled = false,
    showSaveButton = true,
  },
  ref,
) {
  const [store] = useState(() =>
    createRuleSetupStore({
      name: "Experiment evaluators",
      filter: [],
      sampling: 1,
      assignments: initialAssignments,
    }),
  );
  const isDirty = useStore(store, isRuleDraftDirty);

  const save = async () => {
    if (disabled || !isDirty) return;

    const state = store.getState();
    await onSaveAssignments(state.assignments);
    store.setState({
      initialDraft: {
        name: state.name,
        filter: state.filter,
        sampling: state.sampling,
        assignments: state.assignments,
      },
    });
  };
  useImperativeHandle(ref, () => ({ save }));

  return (
    <div className="space-y-3">
      <EvaluatorAssignmentsEditor
        evaluatorOptions={evaluatorOptions}
        store={store}
        search={search}
        onSearchChange={onSearchChange}
        sampleObject={sampleObject}
        unvalidatedSourceColumnIds={unvalidatedSourceColumnIds}
        costEstimates={[]}
        estimatingEvaluatorIds={[]}
        footerTrailing={null}
        pickerWidth="trigger"
        emptyDescription="이 데이터셋의 평가에 점수를 매길 평가자를 붙이세요."
        sourceUnavailableMessage="JSON 경로를 확인할 데이터셋 문항이 없습니다."
        disabled={disabled}
      />
      {showSaveButton ? (
        <div className="flex justify-end">
          <Button
            type="button"
            size="sm"
            disabled={disabled || !isDirty}
            onClick={() => {
              save().catch(() => {
                // The mutation displays its error toast and the draft remains dirty.
              });
            }}
          >
            저장
          </Button>
        </div>
      ) : null}
    </div>
  );
});
