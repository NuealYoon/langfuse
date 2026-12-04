/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  DialogClose,
} from "@/src/components/ui/dialog";
import { Switch } from "@/src/components/design-system/Switch/Switch";
import { Button } from "@/src/components/ui/button";
import { useInternalViewMode } from "../hooks/useInternalViewMode";

export function InternalViewModeDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const viewMode = useInternalViewMode();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>보기 방식</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <DialogDescription className="m-0 leading-relaxed">
            내부 보기에는 Langfuse 팀을 위한 아직 나오지 않은 기능이 들어
            있습니다. 끄면 외부 보기가 됩니다. 권한과 미리 써 보기 설정은 바뀌지
            않습니다.
          </DialogDescription>
          <div className="flex items-center gap-4 py-2">
            <label
              htmlFor="internal-view-mode"
              className="flex cursor-pointer items-center gap-2 text-sm"
            >
              내부 보기
            </label>
            <Switch
              id="internal-view-mode"
              checked={viewMode.mode === "INTERNAL"}
              disabled={viewMode.saving}
              onCheckedChange={(enabled) =>
                viewMode.setMode(enabled ? "INTERNAL" : "EXTERNAL")
              }
            />
          </div>
        </DialogBody>
        <DialogFooter className="p-4">
          <DialogClose asChild>
            <Button variant="ghost">닫기</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
