import { CheckCircle2, Circle, TrashIcon } from "@langfuse/icons";
import { Button } from "@/src/components/ui/button";
import { CodeMirrorEditor } from "@/src/components/editor/CodeMirrorEditor";
import { useState, useCallback } from "react";
import { type ChatMessage } from "@langfuse/shared";

import { usePlaygroundContext } from "../context/PlaygroundProvider";
import { type PlaceholderMessageFillIn } from "../types";
import { useNamingConflicts } from "../hooks/useNamingConflicts";

export const MessagePlaceholderComponent: React.FC<{
  messagePlaceholder: PlaceholderMessageFillIn;
}> = ({ messagePlaceholder }) => {
  const {
    updateMessagePlaceholderValue,
    deleteMessagePlaceholder,
    promptVariables,
    messagePlaceholders,
  } = usePlaygroundContext();
  const { name, value, isUsed } = messagePlaceholder;
  const [error, setError] = useState<string | null>(null);
  const { isPlaceholderConflicting } = useNamingConflicts(
    promptVariables,
    messagePlaceholders,
  );
  const hasConflict = isPlaceholderConflicting(name);

  const handleInputChange = useCallback(
    (jsonString: string) => {
      try {
        const parsed = jsonString.trim() === "" ? [] : JSON.parse(jsonString);

        // Basic validation: must be an array of objects
        if (!Array.isArray(parsed)) {
          setError("객체의 배열로 적으세요");
          return;
        }

        // Check that all items are objects
        const allObjects = parsed.every(
          (item) =>
            typeof item === "object" && item !== null && !Array.isArray(item),
        );

        if (!allObjects) {
          setError("모든 항목이 객체여야 합니다");
          return;
        }

        // Allow arbitrary objects - no strict role/content validation
        updateMessagePlaceholderValue(name, parsed as ChatMessage[]);
        setError(null);
      } catch {
        setError("JSON 형식이 올바르지 않습니다");
      }
    },
    [name, updateMessagePlaceholderValue],
  );

  const UsedIcon = isUsed ? CheckCircle2 : Circle;
  const iconColor = isUsed ? "green" : "grey";

  return (
    <div className="p-1">
      <div className="mb-1 flex flex-row items-center">
        <span className="flex flex-1 flex-row space-x-2 text-xs">
          <UsedIcon size="base" __rawStyle={{ color: iconColor }} />
          <p
            className={`min-w-[90px] truncate font-mono ${hasConflict ? "text-red-500" : ""}`}
            title={name}
          >
            {name ? name : "이름 없는 자리 표시"}
          </p>
        </span>
        <Button
          variant="ghost"
          size="icon"
          title="자리 표시 지우기"
          disabled={isUsed}
          onClick={() => deleteMessagePlaceholder(name)}
          className="p-0"
        >
          {!isUsed && <TrashIcon size="base" color="default" />}
        </Button>
      </div>

      <CodeMirrorEditor
        value={
          value.length === 0
            ? `[\n  {\n    "role": "",\n    "content": ""\n  }\n]`
            : JSON.stringify(value, null, 2)
        }
        onChange={handleInputChange}
        mode="json"
        className={`max-h-60 w-full resize-y p-1 font-mono text-xs focus:outline-hidden ${hasConflict ? "border border-red-500" : ""}`}
        editable={true}
        lineNumbers={false}
        placeholder={`[\n  {\n    "role": "user",\n    "content": "Hello!"\n  },\n  {\n    "role": "assistant",\n    "content": "Hi there!"\n  }\n]`}
        enableSearchKeymap={false}
      />

      {hasConflict && (
        <p className="mt-1 text-xs text-red-500">
          자리 표시 이름이 변수 이름과 겹칩니다. 서로 다른 이름을 쓰세요.
        </p>
      )}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};
