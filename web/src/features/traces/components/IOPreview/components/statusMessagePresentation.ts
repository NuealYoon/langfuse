import { deepParseJson, type ObservationLevelType } from "@langfuse/shared";
import { assertUnreachable } from "@/src/utils/types";

// Status messages do not use the async I/O parser. Keep shallow structured
// values below the eager JSON viewers' tree budget; larger values stay text.
const STATUS_MESSAGE_JSON_PARSE_LIMIT = 5_000;

export interface ObservationStatusMessage {
  level: ObservationLevelType;
  message: string;
}

export function parseStructuredStatusMessage(message: string) {
  if (message.length > STATUS_MESSAGE_JSON_PARSE_LIMIT) return undefined;

  const parsed = deepParseJson(message, {
    maxSize: STATUS_MESSAGE_JSON_PARSE_LIMIT,
    maxDepth: 2,
  });

  return typeof parsed === "object" && parsed !== null ? parsed : undefined;
}

export function getStatusMessagePresentation(level: ObservationLevelType) {
  if (level === "ERROR") {
    return {
      title: "오류",
      tone: "danger" as const,
    };
  }

  if (level === "WARNING") {
    return {
      title: "경고",
      tone: "warning" as const,
    };
  }

  if (level === "DEBUG") {
    return {
      title: "디버그",
      tone: "muted" as const,
    };
  }

  if (level === "DEFAULT") {
    return {
      title: "상태",
      tone: "neutral" as const,
    };
  }

  return assertUnreachable(level);
}
