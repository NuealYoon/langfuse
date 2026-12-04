/* eslint-disable @repo/no-style-props, @repo/no-abstracted-overlay-trigger, @repo/component-file-structure, @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { ModelParameters } from "@/src/components/ModelParameters";
import { CardContent, Card } from "@/src/components/ui/card";
import { useModelParams } from "@/src/features/playground/page/hooks/useModelParams";
import { Button } from "@/src/components/ui/button";
import { api } from "@/src/utils/api";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import type { ToastOperation } from "@/src/features/notifications/toastAnalytics";
import { Skeleton } from "@/src/components/ui/skeleton";
import { useEvaluationModel } from "@/src/features/evals/hooks/useEvaluationModel";
import { DeleteEvaluationModelButton } from "@/src/components/deleteButton";
import { ManageDefaultEvalModel } from "@/src/features/evals/components/ManageDefaultEvalModel";
import { useState } from "react";
import {
  DialogContent,
  DialogTitle,
  DialogTrigger,
  Dialog,
} from "@/src/components/ui/dialog";
import { getFinalModelParams } from "@/src/utils/getFinalModelParams";
import { Pencil } from "@langfuse/icons";
import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";

type DefaultEvalModelSuccessMessage = {
  operation: ToastOperation;
  title: string;
  description: string;
};

function useDefaultEvalModelSetup({
  projectId,
  onSuccess,
  successMessage,
}: {
  projectId: string;
  onSuccess?: () => void;
  successMessage: DefaultEvalModelSuccessMessage;
}) {
  const utils = api.useUtils();
  const [formError, setFormError] = useState<string | null>(null);

  const hasWriteAccess = useHasProjectAccess({
    projectId,
    scope: "evalDefaultModel:CUD",
  });

  const {
    modelParams,
    setModelParams,
    updateModelParamValue,
    setModelParamEnabled,
    availableModels,
    providerModelCombinations,
    availableProviders,
  } = useModelParams();

  const { selectedModel, isDefaultModelLoading } = useEvaluationModel(
    projectId,
    setModelParams,
  );

  const { mutateAsync: upsertDefaultModel, isPending: isUpsertLoading } =
    api.defaultLlmModel.upsertDefaultModel.useMutation({
      onSuccess: () => {
        showSuccessToast(successMessage);

        utils.defaultLlmModel.fetchDefaultModel.invalidate({ projectId });
        setFormError(null);
        onSuccess?.();
      },
      onError: (error) => {
        setFormError(error.message);
      },
    });

  const executeUpsertMutation = async () => {
    await upsertDefaultModel({
      projectId,
      provider: modelParams.provider.value,
      adapter: modelParams.adapter.value,
      model: modelParams.model.value,
      modelParams: getFinalModelParams(modelParams),
    });
  };

  return {
    availableModels,
    availableProviders,
    executeUpsertMutation,
    formError,
    hasWriteAccess,
    isDefaultModelLoading,
    isUpsertLoading,
    modelParams,
    providerModelCombinations,
    selectedModel,
    setModelParamEnabled,
    setFormError,
    updateModelParamValue,
  };
}

function DefaultEvalModelFields({
  setup,
  errorClassName = "w-full text-center",
}: {
  setup: ReturnType<typeof useDefaultEvalModelSetup>;
  errorClassName?: string;
}) {
  return (
    <>
      <ModelParameters
        customHeader={<p className="leading-none font-bold">LLM 연결</p>}
        modelParams={setup.modelParams}
        availableModels={setup.availableModels}
        providerModelCombinations={setup.providerModelCombinations}
        availableProviders={setup.availableProviders}
        updateModelParamValue={setup.updateModelParamValue}
        setModelParamEnabled={setup.setModelParamEnabled}
        formDisabled={!setup.hasWriteAccess}
      />
      <p className="text-muted-foreground text-xs">
        도구 호출(function calling)을 지원하는 모델을 고르세요.
      </p>
      {setup.formError ? (
        <p className={errorClassName}>
          <span className="font-bold">오류:</span> {setup.formError}
        </p>
      ) : null}
    </>
  );
}

export function DefaultEvalModelSetup({
  projectId,
  onSuccess,
}: {
  projectId: string;
  onSuccess?: () => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const setup = useDefaultEvalModelSetup({
    projectId,
    onSuccess: () => {
      setIsEditing(false);
      onSuccess?.();
    },
    successMessage: {
      operation: "evaluation_model.update",
      title: "기본 평가 모델을 바꿨습니다",
      description: "실행 중인 모든 평가자가 새 모델을 씁니다.",
    },
  });

  if (setup.isDefaultModelLoading) {
    return <Skeleton className="h-[500px] w-full" />;
  }

  return (
    <>
      <Card className="mt-3 flex flex-col gap-6">
        <CardContent>
          <p className="my-2 text-lg font-bold">평가에 쓸 LLM 연결 만들기</p>
          <ManageDefaultEvalModel
            projectId={projectId}
            variant="color-coded"
            setUpMessage={
              <>
                LLM-as-a-judge 평가로 점수를 매기려면 LLM 연결이 필요합니다.
                평가자마다 다른 모델을 정할 수도 있습니다.{" "}
                <a
                  href="https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge#how-llm-as-a-judge-works"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  더 알아보기
                </a>
              </>
            }
            className="text-sm font-normal"
            showEditButton={false}
          />
        </CardContent>
      </Card>

      <div className="mt-2 flex justify-end gap-2">
        {setup.selectedModel && (
          <DeleteEvaluationModelButton
            projectId={projectId}
            scope="evalDefaultModel:CUD"
          />
        )}

        <Dialog
          open={isEditing}
          onOpenChange={(open) => {
            setIsEditing(open);
            if (!open) {
              setup.setFormError(null);
            }
          }}
        >
          <DialogTrigger asChild>
            <Button
              disabled={!setup.hasWriteAccess}
              onClick={() => {
                setIsEditing(true);
              }}
            >
              <Pencil size="base" __rawClassName="mr-2" />
              {setup.selectedModel ? "고치기" : "정하기"}
            </Button>
          </DialogTrigger>
          <DialogContent className="px-3 py-10">
            <DialogTitle className="sr-only">기본 평가 모델</DialogTitle>
            <div className="flex flex-col gap-2">
              <DefaultEvalModelFields setup={setup} />
              <div className="mt-2 flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  취소
                </Button>
                {setup.selectedModel ? (
                  <UpdateButton
                    projectId={projectId}
                    isLoading={setup.isUpsertLoading}
                    error={setup.formError ?? undefined}
                    executeUpsertMutation={setup.executeUpsertMutation}
                  />
                ) : (
                  <Button
                    disabled={
                      !setup.hasWriteAccess || !setup.modelParams.provider.value
                    }
                    onClick={setup.executeUpsertMutation}
                  >
                    저장
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}

export function InlineDefaultEvalModelSetup({
  projectId,
  onSuccess,
  submitLabel = "저장",
}: {
  projectId: string;
  onSuccess?: () => void;
  submitLabel?: string;
}) {
  const setup = useDefaultEvalModelSetup({
    projectId,
    onSuccess,
    successMessage: {
      operation: "evaluation_model.set",
      title: "기본 평가 모델을 정했습니다",
      description: "이제 LLM-as-a-judge 평가자가 이 모델을 쓸 수 있습니다.",
    },
  });

  if (setup.isDefaultModelLoading) {
    return <Skeleton className="h-[360px] w-full" />;
  }

  return (
    <>
      <div className="space-y-3">
        <DefaultEvalModelFields
          setup={setup}
          errorClassName="w-full text-center text-sm"
        />
      </div>
      <div className="flex w-full justify-end">
        <Button
          loading={setup.isUpsertLoading}
          disabled={!setup.hasWriteAccess || !setup.modelParams.provider.value}
          onClick={setup.executeUpsertMutation}
        >
          {submitLabel}
        </Button>
      </div>
    </>
  );
}

function UpdateButton({
  projectId,
  isLoading,
  error,
  executeUpsertMutation,
}: {
  projectId: string;
  isLoading: boolean;
  error?: string;
  executeUpsertMutation: () => Promise<void>;
}) {
  const hasWriteAccess = useHasProjectAccess({
    projectId,
    scope: "evalDefaultModel:CUD",
  });

  return (
    <ConfirmationDialogController
      title="기본 모델을 바꿀까요?"
      text="기본 모델을 바꾸면 이 모델을 쓰는 실행 중인 평가자가 모두 바뀝니다. 계속하려면 확인해 주세요."
      confirmationText="바꾸기"
      confirmLabel="확인"
      variant="default"
      loading={isLoading}
      error={error}
      onConfirm={executeUpsertMutation}
    >
      {({ openDialog }) => (
        <Button
          disabled={!hasWriteAccess}
          onClick={(e) => {
            e.stopPropagation();
            openDialog();
          }}
        >
          바꾸기
        </Button>
      )}
    </ConfirmationDialogController>
  );
}
