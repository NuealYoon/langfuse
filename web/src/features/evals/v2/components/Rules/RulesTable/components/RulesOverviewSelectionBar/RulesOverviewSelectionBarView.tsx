/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { Pause, Play, Trash2 } from "@langfuse/icons";
import { OverviewSelectionBar } from "@/src/components/table/OverviewSelectionBar/OverviewSelectionBar";
import { Button } from "@/src/components/ui/button";
import { ConfirmDialog } from "@/src/components/ui/ConfirmDialog";

export function RulesOverviewSelectionBarView({
  selectedCount,
  hasWriteAccess,
  statusChangePending,
  deletePending,
  deleteDialogOpen,
  onClear,
  onEnable,
  onDisable,
  onDelete,
  onDeleteDialogOpenChange,
  onConfirmDelete,
}: {
  selectedCount: number;
  hasWriteAccess: boolean;
  statusChangePending: boolean;
  deletePending: boolean;
  deleteDialogOpen: boolean;
  onClear: () => void;
  onEnable: () => void;
  onDisable: () => void;
  onDelete: () => void;
  onDeleteDialogOpenChange: (open: boolean) => void;
  onConfirmDelete: () => void;
}) {
  return (
    <>
      <OverviewSelectionBar selectedCount={selectedCount} onClear={onClear}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!hasWriteAccess || statusChangePending}
          onClick={onEnable}
        >
          <Play size="base" color="default" __rawClassName="mr-2" /> 켜기
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!hasWriteAccess || statusChangePending}
          onClick={onDisable}
        >
          <Pause size="base" color="default" __rawClassName="mr-2" /> 끄기
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!hasWriteAccess}
          onClick={onDelete}
        >
          <Trash2 size="base" color="default" __rawClassName="mr-2" /> 지우기
        </Button>
      </OverviewSelectionBar>
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={onDeleteDialogOpenChange}
        title="평가 규칙을 지울까요?"
        description={`규칙 ${selectedCount}개와 평가자 연결을 완전히 지웁니다.`}
        confirmLabel="지우기"
        loading={deletePending}
        onConfirm={onConfirmDelete}
      />
    </>
  );
}
