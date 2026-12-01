import { useCopyFeedback } from "./useCopyFeedback.pure";
import {
  copyRichTextToClipboard,
  copyTextToClipboard,
} from "@/src/utils/clipboard";

export function useCopyToClipboard(options?: { successDuration?: number }) {
  const { runCopy, ...feedback } = useCopyFeedback({
    ...options,
    onCopy: copyTextToClipboard,
  });
  const copyRich = (content: { text: string; html: string }) =>
    runCopy(() => copyRichTextToClipboard(content));
  return { ...feedback, copyRich };
}
