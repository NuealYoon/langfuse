import { type TableViewPresetDomain } from "@langfuse/shared";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";

export function SessionDeleteViewDialog({
  view,
  canEdit,
  isPending,
  error,
  onDelete,
}: {
  view: Pick<TableViewPresetDomain, "id" | "name">;
  canEdit: boolean;
  isPending: boolean;
  error: string | undefined;
  onDelete: () => Promise<void>;
}) {
  const disabled = !canEdit || view.id === "messages" || isPending;
  return (
    <Dialog
      title={`${view.name}을(를) 지울까요?`}
      noCapture
      actions={[
        {
          label: "보기 지우기",
          variant: "destructive",
          loading: isPending,
          disabled,
          onClick: async () => {
            if (disabled) return;
            await onDelete();
          },
        },
      ]}
    >
      <Dialog.Body>
        <p>이 프로젝트의 모든 사람에게서 저장한 보기를 완전히 지웁니다.</p>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
      </Dialog.Body>
    </Dialog>
  );
}
