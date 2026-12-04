import {
  extractValueFromObjectAsString,
  isValidVariableName,
  MUSTACHE_REGEX,
} from "@langfuse/shared";

import type { InterpolatedPromptPreviewState } from "@/src/features/evals/v2/components/Evaluators/Judges/PromptVariableEditor/PromptVariableEditor";
import type { VariableFieldState } from "@/src/features/evals/v2/types/variableMapping";

const SAMPLE_REQUIRED_MESSAGE =
  "변수를 채운 Prompt를 미리 보려면 시험 칸에서 표본 Observation을 고르세요.";

export function buildInterpolatedPromptPreview({
  prompt,
  mappings,
  sourceObject,
}: {
  prompt: string;
  mappings: Array<{ variable: string; fieldState: VariableFieldState }>;
  sourceObject: Record<string, unknown> | null;
}): InterpolatedPromptPreviewState {
  if (!sourceObject) {
    return { status: "unavailable", message: SAMPLE_REQUIRED_MESSAGE };
  }

  const values = new Map<string, string>();
  for (const { variable, fieldState } of mappings) {
    if (!fieldState.selectedColumnId) {
      return {
        status: "unavailable",
        message: `Prompt를 미리 보려면 {{${variable}}}을(를) 표본 데이터에 연결하세요.`,
      };
    }

    const extracted = extractValueFromObjectAsString(
      sourceObject,
      fieldState.selectedColumnId,
      fieldState.jsonSelector ?? undefined,
    );
    if (extracted.error) {
      return {
        status: "unavailable",
        message: `Prompt를 미리 보려면 {{${variable}}}의 연결을 고치세요.`,
      };
    }
    values.set(variable, extracted.value);
  }

  const fragments: Extract<
    InterpolatedPromptPreviewState,
    { status: "ready" }
  >["fragments"] = [];
  let cursor = 0;

  for (const match of prompt.matchAll(MUSTACHE_REGEX)) {
    const variable = match[1];
    if (!isValidVariableName(variable)) continue;

    const start = match.index;
    if (start > cursor) {
      fragments.push({ type: "text", text: prompt.slice(cursor, start) });
    }
    fragments.push({
      type: "variable",
      name: variable,
      value: values.get(variable) ?? "",
    });
    cursor = start + match[0].length;
  }

  if (cursor < prompt.length) {
    fragments.push({ type: "text", text: prompt.slice(cursor) });
  }

  return { status: "ready", fragments };
}
