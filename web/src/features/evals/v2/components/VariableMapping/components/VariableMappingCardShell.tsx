import { Pencil, TextCursorInput, Trash2, X } from "@langfuse/icons";

import { Button } from "@/src/components/ui/button";
import { CollapsibleCard } from "@/src/features/evals/v2/components/CollapsibleCard/CollapsibleCard";
import {
  VariableMappingCardHeaderContent,
  type VariableDisplay,
} from "./VariableMappingCardHeaderContent";
import { StateKeyNameInput } from "./StateKeyNameInput/StateKeyNameInput";

export type { VariableDisplay };

/** Renaming a state key: the header swaps the name for an input. */
export type VariableRenameControls = {
  isRenaming: boolean;
  onRenamingChange: (renaming: boolean) => void;
  onRename: (next: string) => void;
  validateName: (next: string) => string | null;
};

/** Presentational shell for one editable prompt-variable mapping. */
function VariableMappingCardShell({
  variable,
  variableDisplay,
  mapping,
  isUnmapped,
  warningMessage,
  isExpanded,
  isEditing,
  onExpandedChange,
  onEditingChange,
  onDelete,
  rename,
  children,
}: {
  variable: string;
  variableDisplay?: VariableDisplay;
  mapping?: React.ReactNode;
  isUnmapped: boolean;
  warningMessage?: string | null;
  isExpanded: boolean;
  isEditing: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onEditingChange: (editing: boolean) => void;
  onDelete?: () => void;
  rename?: VariableRenameControls;
  children?: React.ReactNode;
}) {
  const isRenaming = rename?.isRenaming ?? false;
  const canToggle = !isEditing && !isRenaming;
  const bodyVisible = isExpanded || isEditing;
  const triggerTitle = (() => {
    if (isEditing) {
      return "고치기를 끝낸 뒤 접을 수 있습니다";
    }
    if (bodyVisible) {
      return `{{${variable}}} 연결 접기`;
    }
    return `{{${variable}}} 연결 펼치기`;
  })();

  return (
    <CollapsibleCard
      open={bodyVisible}
      onOpenChange={onExpandedChange}
      disabled={!canToggle}
      headerInteractive={!isRenaming}
      triggerTitle={triggerTitle}
      header={
        isRenaming && rename ? (
          <StateKeyNameInput
            key={variable}
            value={variable}
            validate={rename.validateName}
            onCommit={rename.onRename}
            onCancel={() => rename.onRenamingChange(false)}
          />
        ) : (
          <VariableMappingCardHeaderContent
            variable={variable}
            variableDisplay={variableDisplay}
            mapping={mapping}
            isUnmapped={isUnmapped}
            warningMessage={warningMessage}
          />
        )
      }
      actions={
        <span className="flex shrink-0 items-center pr-1">
          {rename && !isRenaming ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              title={`${variable} 이름 바꾸기`}
              onClick={() => rename.onRenamingChange(true)}
            >
              <TextCursorInput size="sm" color="default" />
            </Button>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            title={isEditing ? "취소 (지금 연결 유지)" : "연결 바꾸기"}
            aria-expanded={isEditing}
            disabled={isRenaming}
            onClick={() => onEditingChange(!isEditing)}
          >
            {isEditing ? (
              <X size="sm" color="default" />
            ) : (
              <Pencil size="sm" color="default" />
            )}
          </Button>
          {onDelete ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="hover:text-destructive"
              title={
                variableDisplay === "stateKey"
                  ? `모델에 보내는 자료에서 ${variable} 빼기`
                  : `Prompt에서 {{${variable}}} 빼기`
              }
              onClick={onDelete}
            >
              <Trash2 size="sm" />
            </Button>
          ) : null}
        </span>
      }
    >
      {children}
    </CollapsibleCard>
  );
}

export { VariableMappingCardShell };
