/* eslint-disable no-nested-ternary, @typescript-eslint/no-deprecated, @typescript-eslint/no-use-before-define -- Legacy UI usage retained during migration to design-system components. */
import React from "react";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import DiffViewer from "@/src/components/DiffViewer";

type CorrectedOutputDiffDialogProps = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  actualOutput?: unknown;
  correctedOutput: string;
  strictJsonMode: boolean;
  /**
   * True when the original output exists but was too large to load into the
   * view (gated). Distinguishes "too large to diff" from "no output at all".
   */
  actualOutputTooLarge?: boolean;
};

/**
 * Formats output for diff display
 * @param output - The output to format
 * @param strictJsonMode - Whether to enforce JSON formatting
 * @returns Formatted string for display
 */
const formatOutputForDiff = (
  output: unknown,
  strictJsonMode: boolean,
): string => {
  if (output === null || output === undefined) {
    return "";
  }

  // If strict JSON mode, try to format as JSON
  if (strictJsonMode) {
    try {
      // If it's already a string, try to parse it first
      if (typeof output === "string") {
        const parsed = JSON.parse(output);
        return JSON.stringify(parsed, null, 2);
      }
      // Otherwise just stringify the object
      return JSON.stringify(output, null, 2);
    } catch {
      // If JSON formatting fails, fall back to string representation
      return typeof output === "string" ? output : JSON.stringify(output);
    }
  }

  // Non-strict mode: convert to string
  return typeof output === "string" ? output : JSON.stringify(output, null, 2);
};

export const CorrectedOutputDiffDialog: React.FC<
  CorrectedOutputDiffDialogProps
> = ({ isOpen, setIsOpen, ...bodyProps }) => {
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent size="xl">
        <DialogHeader>
          <DialogTitle>고친 출력 비교</DialogTitle>
          <DialogDescription>
            원래 출력과 고친 출력을 견줍니다
          </DialogDescription>
        </DialogHeader>

        <CorrectedOutputDiffBody {...bodyProps} />

        <DialogFooter>
          <Button onClick={() => setIsOpen(false)}>닫기</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Rendered inside DialogContent so formatting only runs while the dialog is shown.
const CorrectedOutputDiffBody = ({
  actualOutput,
  correctedOutput,
  strictJsonMode,
  actualOutputTooLarge = false,
}: Omit<CorrectedOutputDiffDialogProps, "isOpen" | "setIsOpen">) => {
  const formattedActualOutput = formatOutputForDiff(
    actualOutput,
    strictJsonMode,
  );
  const formattedCorrectedOutput = formatOutputForDiff(
    correctedOutput,
    strictJsonMode,
  );

  // Check if there's no original output to compare. When the output exists but
  // was too large to load into the view, we cannot diff it — but that is not
  // the same as there being no original output.
  const hasNoOriginalOutput =
    !actualOutputTooLarge &&
    (actualOutput === null || actualOutput === undefined);

  return (
    <DialogBody>
      {actualOutputTooLarge ? (
        <div className="space-y-4">
          <div className="text-muted-foreground rounded-md border border-dashed p-4 text-sm">
            <p className="text-foreground font-bold">
              원래 출력이 너무 커서 견줄 수 없습니다
            </p>
            <p className="mt-1">
              원래 출력이 너무 커서 여기서 나란히 견줄 수 없습니다. 고친 출력은
              아래에 보이며 그대로 저장됩니다.
            </p>
          </div>
          <div>
            <p className="mb-1 text-sm font-bold">고친 출력</p>
            <pre className="ph-no-capture bg-muted/30 max-h-[50vh] overflow-auto rounded-md border p-3 text-xs break-words whitespace-pre-wrap">
              {formattedCorrectedOutput}
            </pre>
          </div>
        </div>
      ) : hasNoOriginalOutput ? (
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <div className="text-muted-foreground">
            <p className="text-lg font-bold">원래 출력이 없습니다</p>
            <p className="mt-2 text-sm">
              고친 출력과 견줄 원래 출력이 없습니다.
            </p>
          </div>
        </div>
      ) : (
        <div className="ph-no-capture space-y-4">
          <DiffViewer
            oldString={formattedActualOutput}
            newString={formattedCorrectedOutput}
            oldLabel="원래 출력"
            newLabel="고친 출력"
          />
        </div>
      )}
    </DialogBody>
  );
};
