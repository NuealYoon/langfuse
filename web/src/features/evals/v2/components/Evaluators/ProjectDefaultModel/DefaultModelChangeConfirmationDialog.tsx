/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { ArrowRight } from "@langfuse/icons";

import { ConfirmDialog } from "@/src/components/ui/ConfirmDialog";
import type { JudgeModel } from "@/src/features/evals/v2/judgeModel";

export function DefaultModelChangeConfirmationDialog({
  open,
  currentModel,
  nextModel,
  loading,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  currentModel: JudgeModel | null;
  nextModel: JudgeModel;
  loading: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="프로젝트 기본 모델 정하기"
      description="프로젝트 기본값을 따르는 평가자는 다음 실행부터 새 모델을 씁니다. 모델을 따로 정한 평가자는 그대로입니다. 새 평가자는 기본값으로 시작합니다."
      confirmLabel={currentModel ? "기본값 바꾸기" : "기본값 정하기"}
      confirmVariant="default"
      loading={loading}
      onConfirm={onConfirm}
    >
      <div className="bg-muted flex items-center gap-2 rounded-md border px-3 py-2 font-mono text-sm">
        {currentModel ? (
          <>
            <span
              className="truncate"
              title={`${currentModel.provider} / ${currentModel.model}`}
            >
              {currentModel.provider} / {currentModel.model}
            </span>
            <ArrowRight size="base" color="muted" />
          </>
        ) : null}
        <span
          className="truncate"
          title={`${nextModel.provider} / ${nextModel.model}`}
        >
          {nextModel.provider} / {nextModel.model}
        </span>
      </div>
    </ConfirmDialog>
  );
}
