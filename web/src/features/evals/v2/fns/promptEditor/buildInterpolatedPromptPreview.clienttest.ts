import { describe, expect, it } from "vitest";

import { buildInterpolatedPromptPreview } from "./buildInterpolatedPromptPreview";

describe("buildInterpolatedPromptPreview", () => {
  it("interpolates prompt variables from the selected sample", () => {
    expect(
      buildInterpolatedPromptPreview({
        prompt: "Input: {{input}}\nResponse: {{output}}",
        mappings: [
          {
            variable: "input",
            fieldState: { selectedColumnId: "input", jsonSelector: null },
          },
          {
            variable: "output",
            fieldState: { selectedColumnId: "output", jsonSelector: "$.text" },
          },
        ],
        sourceObject: {
          input: "Hello",
          output: { text: "Hi there" },
        },
      }),
    ).toEqual({
      status: "ready",
      fragments: [
        { type: "text", text: "Input: " },
        { type: "variable", name: "input", value: "Hello" },
        { type: "text", text: "\nResponse: " },
        { type: "variable", name: "output", value: "Hi there" },
      ],
    });
  });

  it("explains why preview is unavailable without a selected sample", () => {
    expect(
      buildInterpolatedPromptPreview({
        prompt: "Input: {{input}}",
        mappings: [
          {
            variable: "input",
            fieldState: { selectedColumnId: "input", jsonSelector: null },
          },
        ],
        sourceObject: null,
      }),
    ).toEqual({
      status: "unavailable",
      message:
        "변수를 채운 Prompt를 미리 보려면 시험 칸에서 표본 Observation을 고르세요.",
    });
  });
});
