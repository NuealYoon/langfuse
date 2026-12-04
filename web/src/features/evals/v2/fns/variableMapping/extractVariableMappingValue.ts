import {
  deepParseJsonIterative,
  extractValueFromObjectAsString,
} from "@langfuse/shared";

export function extractVariableMappingValue(
  sourceObject: Record<string, unknown>,
  selectedColumnId: string,
  jsonSelector?: string,
) {
  if (jsonSelector) {
    const selectedValue = deepParseJsonIterative(
      sourceObject[selectedColumnId],
    );
    if (selectedValue === null || typeof selectedValue !== "object") {
      return {
        value: "",
        error: new Error(
          "고른 표본 값이 구조가 있는 데이터가 아니라 JSONPath를 쓸 수 없습니다.",
        ),
      };
    }
  }

  const extracted = extractValueFromObjectAsString(
    sourceObject,
    selectedColumnId,
    jsonSelector,
  );
  if (jsonSelector && !extracted.error && !extracted.value) {
    return {
      value: "",
      error: new Error("이 JSONPath에 맞는 값이 고른 표본에 없습니다."),
    };
  }

  return extracted;
}
