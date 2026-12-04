/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { ConfirmDialog } from "@/src/components/ui/ConfirmDialog";

export function EvaluatorBulkDeleteDialog({
  open,
  scope,
  isDeleting,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  scope: "selected" | "allMatching";
  isDeleting: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void | Promise<void>;
}) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={
        scope === "allMatching"
          ? "조건에 맞는 평가자를 모두 지울까요?"
          : "고른 평가자를 지울까요?"
      }
      description="모든 버전과 평가 규칙 연결을 지웁니다."
      confirmLabel="평가자 지우기"
      loading={isDeleting}
      onConfirm={onConfirm}
    />
  );
}
