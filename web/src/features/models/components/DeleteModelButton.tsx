/* eslint-disable @repo/no-abstracted-overlay-trigger */
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { Button } from "@/src/components/ui/button";
import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";
import { type GetModelResult } from "@/src/features/models/validation";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { api, reportTrpcErrorWithoutToast } from "@/src/utils/api";
import { useState } from "react";

export const DeleteModelButton = ({
  modelData,
  projectId,
  onSuccess,
}: {
  modelData: GetModelResult;
  projectId: string;
  onSuccess?: () => void;
}) => {
  const utils = api.useUtils();
  const capture = usePostHogClientCapture();
  const [error, setError] = useState<string | undefined>();
  const mut = api.models.delete.useMutation({
    onSuccess: () => {
      utils.models.invalidate();
      setError(undefined);
      onSuccess?.();
    },
    onError: (error) => setError(error.message),
  });

  const hasAccess = useHasProjectAccess({
    projectId,
    scope: "models:CUD",
  });

  return (
    <ConfirmationDialogController
      title="모델을 지울까요?"
      text="이 모델 정의를 완전히 지웁니다."
      confirmLabel="모델 지우기"
      variant="destructive"
      error={error}
      loading={mut.isPending}
      onConfirm={async () => {
        capture("models:delete_button_click");
        try {
          await mut.mutateAsync({
            projectId,
            modelId: modelData.id,
          });
        } catch (error) {
          reportTrpcErrorWithoutToast(error, "models");
          throw error;
        }
      }}
    >
      {({ openDialog }) => (
        <Button
          variant="outline"
          title="모델 지우기"
          disabled={!hasAccess}
          className="border-light-red flex items-center"
          onClick={() => {
            setError(undefined);
            openDialog();
          }}
        >
          <span className="text-dark-red">지우기</span>
        </Button>
      )}
    </ConfirmationDialogController>
  );
};
