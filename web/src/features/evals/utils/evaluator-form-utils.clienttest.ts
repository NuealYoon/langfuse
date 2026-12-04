import { describe, expect, it } from "vitest";
import {
  evalConfigFormSchema,
  getJsonPathCompatibilityWarning,
} from "./evaluator-form-utils";

describe("getJsonPathCompatibilityWarning", () => {
  it.each([
    {
      selector: "$.items[?(@.status === 'active')]",
      expected: "필터 식([?...])은 지원하지 않아 적용하지 않습니다.",
    },
    {
      selector: "$.items[?@.status]",
      expected: "필터 식([?...])은 지원하지 않아 적용하지 않습니다.",
    },
    {
      selector: "$.items[(@.length - 1)]",
      expected:
        "스크립트 식([(...)])은 지원하지 않습니다. 평가자는 거르지 않은 값을 씁니다.",
    },
    {
      selector: "$.items[-1]",
      expected:
        "음수 배열 위치(예: [-1])는 지원하지 않습니다. [-1:]처럼 범위로 적으세요.",
    },
    {
      selector: "$[‘items’][?@.a]",
      expected: "필터 식([?...])은 지원하지 않아 적용하지 않습니다.",
    },
  ])("warns about unsupported selector $selector", ({ selector, expected }) => {
    expect(getJsonPathCompatibilityWarning(selector)).toBe(expected);
  });

  it.each([
    undefined,
    "",
    "$.items[0]",
    "$.items[-1:]",
    "$['property[-1]']",
    "$['property[?(@.active)]']",
    "$['property[(@.length - 1)]']",
    '$["Don’t"]',
    "$['it’s'].a",
    "$.Don’t",
    "$[‘items’]",
  ])("does not warn about supported selector %s", (selector) => {
    expect(getJsonPathCompatibilityWarning(selector)).toBeNull();
  });
});

describe("evalConfigFormSchema", () => {
  it("blocks configurations with unsupported JSONPath selectors", () => {
    const result = evalConfigFormSchema.safeParse({
      scoreName: "Correctness",
      target: "trace",
      filter: [],
      mapping: [
        {
          templateVariable: "input",
          langfuseObject: "trace",
          objectName: null,
          selectedColumnId: "input",
          jsonSelector: "$.items[?@.status]",
        },
      ],
      sampling: 1,
      delay: 0,
      timeScope: ["NEW"],
      runOnLive: true,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({
          path: ["mapping", 0, "jsonSelector"],
          message: "필터 식([?...])은 지원하지 않아 적용하지 않습니다.",
        }),
      );
    }
  });

  // A target switch nulls selectedColumnId but keeps jsonSelector, hiding the
  // JsonPath input and the only place its warning could render.
  it("ignores unsupported selectors on columns that have no JsonPath input", () => {
    const result = evalConfigFormSchema.safeParse({
      scoreName: "Correctness",
      target: "event",
      filter: [],
      mapping: [
        {
          templateVariable: "input",
          langfuseObject: "event",
          objectName: null,
          selectedColumnId: null,
          jsonSelector: "$.items[?@.status]",
        },
      ],
      sampling: 1,
      delay: 0,
      timeScope: ["NEW"],
      runOnLive: true,
    });

    expect(result.success).toBe(true);
  });
});
