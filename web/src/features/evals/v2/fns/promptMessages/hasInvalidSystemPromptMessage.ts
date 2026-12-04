import type { EvaluatorPromptMessage } from "@langfuse/shared";

export const EMPTY_PROMPT_MESSAGE_ERROR =
  "저장하기 전에 모든 Prompt 메시지에 내용을 입력하세요.";
export const INVALID_SYSTEM_PROMPT_MESSAGE_ERROR =
  "system 메시지는 맨 앞에만 둘 수 있습니다.";

function hasInvalidSystemPromptMessage(
  messages: EvaluatorPromptMessage[],
): boolean {
  return messages.some(
    (message, index) => index > 0 && message.role === "system",
  );
}

function hasEmptyPromptMessage(messages: EvaluatorPromptMessage[]): boolean {
  return messages.some((message) => message.content.trim().length === 0);
}

export function getPromptMessagesValidationError(
  messages: EvaluatorPromptMessage[],
): string | null {
  if (hasEmptyPromptMessage(messages)) return EMPTY_PROMPT_MESSAGE_ERROR;
  if (hasInvalidSystemPromptMessage(messages)) {
    return INVALID_SYSTEM_PROMPT_MESSAGE_ERROR;
  }
  return null;
}
