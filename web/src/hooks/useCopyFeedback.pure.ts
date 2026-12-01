import { createContext, useContext, useEffect, useRef, useState } from "react";

export const CopyTextContext = createContext<(text: string) => Promise<void>>(
  async () => {
    throw new Error("No copy action was provided.");
  },
);

type CopyStatus =
  | { kind: "idle" }
  | { kind: "copied"; consecutiveSuccesses: number }
  | { kind: "failed" };

export function useCopyFeedback({
  successDuration = 1_000,
  onCopy,
}: {
  successDuration?: number;
  onCopy?: (text: string) => Promise<void>;
} = {}) {
  const copyText = useContext(CopyTextContext);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>({ kind: "idle" });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const runCopy = async (copyToClipboard: () => Promise<void> | void) => {
    try {
      await copyToClipboard();
    } catch (error) {
      setCopyStatus({ kind: "failed" });
      throw error;
    } finally {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }

    setCopyStatus((previous) => ({
      kind: "copied",
      consecutiveSuccesses:
        previous.kind === "copied" ? previous.consecutiveSuccesses + 1 : 1,
    }));
    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      setCopyStatus({ kind: "idle" });
    }, successDuration);
  };

  const copy = async (text: string) =>
    runCopy(() => (onCopy ?? copyText)(text));
  return { copy, runCopy, copyStatus, isCopied: copyStatus.kind === "copied" };
}
