import { Dialog } from "@/src/components/design-system/Dialog/Dialog";

export interface DeleteAutomationDialogProps {
  isPending: boolean;
  onConfirm: () => void;
}

export function DeleteAutomationDialog({
  isPending,
  onConfirm,
}: DeleteAutomationDialogProps) {
  return (
    <Dialog
      size="sm"
      title="정말 지울까요?"
      text="이 자동 실행과 실행 기록을 완전히 지웁니다. 되돌릴 수 없습니다."
      actions={[
        {
          label: "자동 실행 지우기",
          variant: "destructive",
          loading: isPending,
          onClick: onConfirm,
        },
      ]}
    />
  );
}
