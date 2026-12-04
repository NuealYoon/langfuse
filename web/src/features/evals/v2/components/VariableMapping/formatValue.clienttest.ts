import { describe, expect, it } from "vitest";

import {
  objectEntriesForPreview,
  previewOf,
  typeBadge,
} from "@/src/features/evals/v2/components/VariableMapping/formatValue";

describe("variable mapping value previews", () => {
  it("uses a friendly label when no sample value is available", () => {
    expect(previewOf(undefined)).toBe("표본 값이 없습니다");
    expect(typeBadge(undefined)).toBe("값 없음");
  });

  it("bounds object rows and serialized subtree previews", () => {
    const value = Object.fromEntries(
      Array.from({ length: 60 }, (_, index) => [
        `field-${index}`,
        "x".repeat(100),
      ]),
    );

    const { entries, remaining } = objectEntriesForPreview(value);

    expect(entries).toHaveLength(50);
    expect(remaining).toBe(10);
    expect(previewOf(value).length).toBeLessThanOrEqual(701);
  });
});
