import { describe, expect, it } from "vitest";
import { translateServerError } from "@/src/utils/translateServerError";

describe("translateServerError", () => {
  it("translates a fixed server message", () => {
    expect(translateServerError("Dataset not found")).toBe(
      "데이터셋을 찾을 수 없습니다",
    );
  });

  it("keeps the values inside a message with slots", () => {
    expect(translateServerError("Prompt my-prompt has invalid format")).toBe(
      "Prompt my-prompt의 형식이 올바르지 않습니다",
    );
  });

  it("translates the scrubbed internal error", () => {
    expect(
      translateServerError(
        "Internal error. Please check error logs in your self-hosted deployment.",
      ),
    ).toBe("내부 오류입니다. 직접 설치한 서버의 오류 기록을 확인하세요.");
  });

  it("leaves unknown messages unchanged", () => {
    expect(translateServerError("Something only the provider says")).toBe(
      "Something only the provider says",
    );
  });
});
