/* eslint-disable no-nested-ternary, @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import React from "react";
import { FormItem, FormLabel, FormMessage } from "@/src/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { TemplateSelector } from "@/src/features/evals/components/TemplateSelector";
import {
  EvaluatorForm,
  useEvaluatorFormTemplate,
} from "@/src/features/evals/components/EvaluatorForm";
import { type EvaluatorsStepProps } from "@/src/features/experiments/types/stepProps";
import { StepHeader } from "@/src/features/experiments/components/shared/StepHeader";
import { ExperimentEvaluatorAssignments } from "@/src/features/experiments/components/ExperimentEvaluatorAssignments/ExperimentEvaluatorAssignments";
import { Skeleton } from "@/src/components/ui/skeleton";

export const EvaluatorsStep: React.FC<EvaluatorsStepProps> = ({
  projectId,
  datasetId,
  datasetVersion,
  evaluatorAssignmentsRef,
  evaluatorState,
  permissions,
}) => {
  const { hasEvalReadAccess, hasEvalWriteAccess } = permissions;
  const legacyEvaluatorState =
    evaluatorState.version === "legacy" ? evaluatorState : undefined;
  const evalTemplate = useEvaluatorFormTemplate({
    evalTemplates: legacyEvaluatorState?.evalTemplates ?? [],
    evalTemplate:
      legacyEvaluatorState?.selectedEvaluatorData?.evaluator.evalTemplate,
    templateId: legacyEvaluatorState?.selectedEvaluatorData?.templateId,
  });
  return (
    <div className="space-y-6">
      <StepHeader
        title="평가자 (고르지 않아도 됨)"
        description={
          evaluatorState.version === "v2"
            ? "평가 결과에 점수를 매길 평가자를 고르고, 변수가 바르게 이어졌는지 봅니다."
            : "평가 결과에 자동으로 점수를 매길 평가자를 설정합니다. 여러 평가자를 더해 모델의 답을 여러 면에서 볼 수 있습니다."
        }
      />

      <FormItem className="space-y-3">
        {evaluatorState.version === "legacy" ? (
          <FormLabel>평가자</FormLabel>
        ) : null}
        {hasEvalReadAccess && datasetId ? (
          evaluatorState.version === "v2" ? (
            evaluatorState.isLoadingAssignments ? (
              <Skeleton className="h-20 w-full" />
            ) : (
              <ExperimentEvaluatorAssignments
                ref={evaluatorAssignmentsRef}
                showSaveButton={false}
                projectId={projectId}
                datasetId={datasetId}
                datasetVersion={datasetVersion}
                evaluatorOptions={evaluatorState.evaluatorOptions}
                initialAssignments={evaluatorState.selectedAssignments}
                search={evaluatorState.search}
                onSearchChange={evaluatorState.onSearchChange}
                onSaveAssignments={evaluatorState.onSaveAssignments}
                disabled={!hasEvalWriteAccess || evaluatorState.isUpdating}
              />
            )
          ) : (
            <TemplateSelector
              projectId={projectId}
              datasetId={datasetId!}
              evalTemplates={evaluatorState.evalTemplates}
              onConfigureTemplate={evaluatorState.handleConfigureEvaluator}
              onSelectEvaluator={evaluatorState.handleSelectEvaluator}
              disabled={!hasEvalWriteAccess}
            />
          )
        ) : (
          <p className="text-muted-foreground text-sm">
            {!hasEvalReadAccess
              ? "평가자를 다룰 권한이 없습니다"
              : "평가자를 설정하려면 먼저 데이터셋을 고르세요"}
          </p>
        )}
        <FormMessage />
      </FormItem>

      {/* Dialog for configuring evaluators */}
      {evaluatorState.version === "legacy" &&
        evaluatorState.selectedEvaluatorData &&
        evalTemplate && (
          <Dialog
            open={evaluatorState.showEvaluatorForm}
            onOpenChange={(open) => {
              if (!open) {
                evaluatorState.handleCloseEvaluatorForm();
              }
            }}
          >
            <DialogContent className="max-h-[90vh] max-w-(--breakpoint-md) overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  평가자{" "}
                  {evaluatorState.selectedEvaluatorData.evaluator.id
                    ? "고치기"
                    : "설정하기"}
                </DialogTitle>
              </DialogHeader>
              <EvaluatorForm
                useDialog={true}
                projectId={projectId}
                evalTemplate={evalTemplate}
                existingEvaluator={
                  evaluatorState.selectedEvaluatorData.evaluator
                }
                mode={
                  evaluatorState.selectedEvaluatorData.evaluator.id
                    ? "edit"
                    : "create"
                }
                hideTargetSection={
                  !evaluatorState.selectedEvaluatorData.evaluator.id
                }
                onFormSuccess={evaluatorState.handleEvaluatorSuccess}
                preprocessFormValues={evaluatorState.preprocessFormValues}
              />
            </DialogContent>
          </Dialog>
        )}
    </div>
  );
};
