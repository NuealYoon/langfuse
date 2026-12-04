import { useState } from "react";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { Input } from "@/src/components/design-system/Input/Input";

type ModernSessionSaveViewDialogContentProps = {
  isSaving: boolean;
  onSave: (viewName: string) => void;
  error?: string;
};

export function ModernSessionSaveViewDialogContent({
  isSaving,
  onSave,
  error,
}: ModernSessionSaveViewDialogContentProps) {
  const [viewName, setViewName] = useState("");
  const saveView = () => onSave(viewName.trim());

  return (
    <Dialog
      title="새 보기로 저장"
      actions={[
        {
          label: "보기 저장",
          loading: isSaving,
          disabled: !viewName.trim() || isSaving,
          onClick: saveView,
        },
      ]}
    >
      <Dialog.Body>
        <div>
          <label
            htmlFor="modern-session-view-name"
            className="mb-2 block text-sm font-bold"
          >
            보기 이름
          </label>
          <Input
            id="modern-session-view-name"
            value={viewName}
            onChange={(event) => setViewName(event.target.value)}
            placeholder="보기의 이름을 적으세요"
            autoFocus
            onKeyDown={(event) => {
              if (event.key === "Enter" && viewName.trim() && !isSaving) {
                saveView();
              }
            }}
          />
        </div>
        {error ? (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        ) : null}
      </Dialog.Body>
    </Dialog>
  );
}
