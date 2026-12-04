const stripJsonPathStringLiterals = (selector: string): string => {
  let quote: "'" | '"' | "`" | null = null;
  let isEscaped = false;

  // Ignore expression-like text inside quoted property names to avoid false warnings.
  return [...selector]
    .map((character) => {
      if (quote) {
        if (isEscaped) {
          isEscaped = false;
        } else if (character === "\\") {
          isEscaped = true;
        } else if (character === quote) {
          quote = null;
        }

        return " ";
      }

      if (character === "'" || character === '"' || character === "`") {
        quote = character;
        return " ";
      }

      return character;
    })
    .join("");
};

export function getJsonPathCompatibilityWarning(
  selector: string | null | undefined,
): string | null {
  if (!selector) return null;

  const selectorWithoutStrings = stripJsonPathStringLiterals(selector);

  if (/\[\s*\?/u.test(selectorWithoutStrings)) {
    return "필터 식([?...])은 지원하지 않아 적용하지 않습니다.";
  }

  if (/\[\s*\(/u.test(selectorWithoutStrings)) {
    return "스크립트 식([(...)])은 지원하지 않습니다. 평가자는 거르지 않은 값을 씁니다.";
  }

  if (/\[\s*-\d+\s*\]/u.test(selectorWithoutStrings)) {
    return "음수 배열 위치(예: [-1])는 지원하지 않습니다. [-1:]처럼 범위로 적으세요.";
  }

  return null;
}
