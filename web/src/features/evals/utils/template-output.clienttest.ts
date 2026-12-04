// @vitest-environment node

import {
  createBooleanEvalOutputDefinition,
  createCategoricalEvalOutputDefinition,
  createNumericEvalOutputDefinition,
} from "@langfuse/shared";
import { getTemplateResultType } from "./template-output";

describe("getTemplateResultType", () => {
  it("returns Numeric for numeric output definitions", () => {
    expect(
      getTemplateResultType(
        createNumericEvalOutputDefinition({
          reasoningDescription: "Why",
          scoreDescription: "How good",
        }),
      ),
    ).toBe("숫자");
  });

  it("returns Categorical for categorical output definitions", () => {
    expect(
      getTemplateResultType(
        createCategoricalEvalOutputDefinition({
          reasoningDescription: "Why",
          scoreDescription: "Classification",
          categories: ["correct", "incorrect"],
        }),
      ),
    ).toBe("분류");
  });

  it("returns Boolean for boolean output definitions", () => {
    expect(
      getTemplateResultType(
        createBooleanEvalOutputDefinition({
          reasoningDescription: "Why",
          scoreDescription: "Return true or false",
        }),
      ),
    ).toBe("참 · 거짓");
  });

  it("returns Numeric for legacy output definitions", () => {
    expect(
      getTemplateResultType({
        reasoning: "Why",
        score: "How good",
      }),
    ).toBe("숫자");
  });

  it("returns Unknown for invalid output definitions", () => {
    expect(getTemplateResultType({ foo: "bar" })).toBe("알 수 없음");
  });
});
