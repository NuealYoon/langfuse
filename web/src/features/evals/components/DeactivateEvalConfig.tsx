/* eslint-disable @repo/no-abstracted-overlay-trigger */
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { EvaluatorStatus } from "@/src/features/evals/types";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { api, type RouterOutputs } from "@/src/utils/api";
import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";
import { Switch } from "@/src/components/design-system/Switch/Switch";
import { isLegacyEvalTarget } from "@/src/features/evals/utils/typeHelpers";
import { useEvalCapabilities } from "@/src/features/evals/hooks/useEvalCapabilities";

export function DeactivateEvalConfig({
  projectId,
  evalConfig,
  onStatusChange,
}: {
  projectId: string;
  evalConfig: RouterOutputs["evals"]["configById"];
  /** Called when the user confirms an activate/deactivate toggle. */
  onStatusChange?: () => void;
}) {
  const utils = api.useUtils();
  const hasAccess = useHasProjectAccess({
    projectId,
    scope: "evaluationRule:CUD",
  });
  const { allowLegacy } = useEvalCapabilities(projectId);
  const capture = usePostHogClientCapture();
  const isActive = evalConfig?.status === EvaluatorStatus.ACTIVE;
  // Where new legacy setups are not allowed (cloud), deactivating a legacy
  // evaluator is a one-way door: reactivating it would amount to setting up
  // a legacy eval again.
  const reactivationBlocked =
    !isActive &&
    isLegacyEvalTarget(evalConfig?.targetObject ?? "") &&
    !allowLegacy;

  const mutEvaluator = api.evals.updateEvalJob.useMutation({
    onSuccess: () => {
      utils.evals.invalidate();
    },
  });

  const onConfirm = async () => {
    if (!projectId) {
      console.error("Project ID is missing");
      return;
    }
    if (reactivationBlocked) {
      return;
    }

    const prevStatus = evalConfig?.status;

    try {
      await mutEvaluator.mutateAsync({
        projectId,
        evalConfigId: evalConfig?.id ?? "",
        config: {
          status: isActive ? EvaluatorStatus.INACTIVE : EvaluatorStatus.ACTIVE,
        },
      });
    } catch (error) {
      // The default mutation error toast reports the failure; the status is
      // unchanged, so keep the dialog open and skip the change callbacks.
      throw error;
    }
    capture(
      prevStatus === EvaluatorStatus.ACTIVE
        ? "eval_config:deactivate"
        : "eval_config:activate",
    );
    onStatusChange?.();
  };

  return (
    <ConfirmationDialogController
      title={isActive ? "평가자를 끌까요?" : "평가자를 켤까요?"}
      text={
        isActive
          ? "평가자를 끕니다. 이 평가자로는 더 이상 Trace를 평가하지 않습니다."
          : "평가자를 켭니다. 새로 들어오는 Trace를 이 평가자로 평가합니다."
      }
      confirmLabel={isActive ? "끄기" : "켜기"}
      variant={isActive ? "destructive" : "default"}
      loading={mutEvaluator.isPending}
      onConfirm={onConfirm}
    >
      {({ openDialog }) => (
        <div className="flex items-center">
          <Switch
            disabled={
              !hasAccess ||
              reactivationBlocked ||
              (evalConfig?.timeScope?.length === 1 &&
                evalConfig.timeScope[0] === "EXISTING")
            }
            checked={isActive}
            color="green"
            onClick={openDialog}
            {...(reactivationBlocked && {
              title:
                "옛 방식의 평가자는 다시 켤 수 없습니다. 새 평가자로 옮기세요.",
            })}
          />
        </div>
      )}
    </ConfirmationDialogController>
  );
}
