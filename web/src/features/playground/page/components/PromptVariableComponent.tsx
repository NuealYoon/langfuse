import { CheckCircle2, Circle, TrashIcon } from "@langfuse/icons";
import { Button } from "@/src/components/ui/button";
import { type PromptVariable } from "@langfuse/shared";
import { CodeMirrorEditor } from "@/src/components/editor/CodeMirrorEditor";

import { usePlaygroundContext } from "../context/PlaygroundProvider";
import { useNamingConflicts } from "../hooks/useNamingConflicts";

export const PromptVariableComponent: React.FC<{
  promptVariable: PromptVariable;
}> = ({ promptVariable }) => {
  const {
    updatePromptVariableValue,
    deletePromptVariable,
    promptVariables,
    messagePlaceholders,
  } = usePlaygroundContext();
  const { name, value, isUsed } = promptVariable;
  const { isVariableConflicting } = useNamingConflicts(
    promptVariables,
    messagePlaceholders,
  );
  const hasConflict = isVariableConflicting(name);

  const handleInputChange = (value: string) => {
    updatePromptVariableValue(name, value);
  };
  const handleDeleteVariable = () => {
    deletePromptVariable(name);
  };
  const isUsedIcon = isUsed ? (
    <CheckCircle2 size="base" __rawStyle={{ color: "green" }} />
  ) : (
    <Circle size="base" __rawStyle={{ color: "grey" }} />
  );
  const isUsedTooltip = isUsed
    ? "쓰고 있는 변수입니다"
    : "쓰지 않는 변수입니다";

  return (
    <div className="p-1">
      <div className="mb-1 flex flex-row items-center">
        <span className="flex flex-1 flex-row space-x-2 text-xs">
          <p title={isUsedTooltip}>{isUsedIcon}</p>
          <p
            className={`min-w-[90px] truncate font-mono ${hasConflict ? "text-red-500" : ""}`}
            title={name}
          >
            {name}
          </p>
        </span>
        <Button
          variant="ghost"
          size="icon"
          title="변수 지우기"
          disabled={isUsed}
          onClick={handleDeleteVariable}
          className="p-0"
        >
          {!isUsed && <TrashIcon size="base" color="default" />}
        </Button>
      </div>

      <CodeMirrorEditor
        value={value}
        onChange={(e) => handleInputChange(e)}
        mode="prompt"
        className={`max-h-40 w-full resize-y p-1 font-mono text-xs focus:outline-hidden ${hasConflict ? "border border-red-500" : ""}`}
        editable={true}
        lineNumbers={false}
        placeholder={name}
        enableSearchKeymap={false}
      />

      {hasConflict && (
        <p className="mt-1 text-xs text-red-500">
          변수 이름이 자리 표시 이름과 겹칩니다. 서로 다른 이름을 쓰세요.
        </p>
      )}
    </div>
  );
};
