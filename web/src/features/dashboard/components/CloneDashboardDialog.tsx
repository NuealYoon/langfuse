import { ExternalLinkIcon } from "@langfuse/icons";
import { Button } from "@/src/components/design-system/Button/Button";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";

export function CloneDashboardDialog({
  dashboardName,
  setAsHome,
  hasPendingChange,
  existingCloneName,
  isPending,
  onConfirm,
  onOpenExisting,
}: {
  dashboardName: string;
  setAsHome: boolean;
  hasPendingChange: boolean;
  existingCloneName?: string;
  isPending: boolean;
  onConfirm: () => void;
  onOpenExisting: () => void;
}) {
  return (
    <Dialog
      title="대시보드 복제"
      actions={[
        {
          label: "복제",
          loading: isPending,
          onClick: onConfirm,
        },
      ]}
    >
      <Dialog.Body>
        <p className="text-muted-foreground">
          <span className="text-foreground font-bold">
            &ldquo;{dashboardName}&rdquo;
          </span>{" "}
          대시보드는 Langfuse가 관리해서 바로 고칠 수 없습니다. 복제하면 이
          프로젝트에 고칠 수 있는 대시보드를 만듭니다.
          {hasPendingChange && " 바꾼 내용은 복제한 대시보드에 들어갑니다."}
          {setAsHome && " 복제한 대시보드가 홈 대시보드가 됩니다."}
        </p>
        <p className="text-muted-foreground">
          Langfuse가 관리하는 카드는 옮기거나 뺄 수 있습니다. 카드의 내용은 아직
          고칠 수 없습니다.
        </p>
        {existingCloneName && (
          <div className="bg-muted/50 flex flex-wrap items-center justify-between gap-2 rounded-md border p-3">
            <span className="text-muted-foreground">
              이 프로젝트에{" "}
              <span className="text-foreground font-bold">
                &ldquo;{existingCloneName}&rdquo;
              </span>{" "}
              대시보드가 이미 있습니다.
              {hasPendingChange
                ? " 그것을 열면 지금 바꾼 내용은 들어가지 않습니다."
                : ""}
            </span>
            <Button
              variant="outline"
              size="sm"
              text="이미 있는 복제본 열기"
              icon={ExternalLinkIcon}
              disabled={isPending}
              onClick={onOpenExisting}
            />
          </div>
        )}
      </Dialog.Body>
    </Dialog>
  );
}
