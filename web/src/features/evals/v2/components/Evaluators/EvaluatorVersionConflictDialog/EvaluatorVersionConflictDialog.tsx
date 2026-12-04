/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { ConfirmDialog } from "@/src/components/ui/ConfirmDialog";

export function EvaluatorVersionConflictDialog({
  open,
  isOverriding,
  onOpenChange,
  onDiscard,
  onOverride,
}: {
  open: boolean;
  isOverriding: boolean;
  onOpenChange: (open: boolean) => void;
  onDiscard: () => void | Promise<void>;
  onOverride: () => void | Promise<void>;
}) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="이 평가자가 바뀌었습니다"
      description="고치는 동안 다른 사람이 새 버전을 저장했습니다. 내 내용을 버리고 최신 버전을 불러오거나, 내 내용을 최신 버전으로 저장하세요. 다른 버전은 버전 기록에 남습니다."
      cancelLabel="내 내용 버리기"
      onCancel={onDiscard}
      confirmLabel="내 내용으로 저장"
      confirmVariant="default"
      loading={isOverriding}
      onConfirm={onOverride}
    />
  );
}
