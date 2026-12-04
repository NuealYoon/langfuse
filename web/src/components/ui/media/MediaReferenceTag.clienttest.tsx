import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { MediaReferenceTag } from "./MediaReferenceTag";
import { classifyMediaValue } from "./mediaUtils";
import { LayerProvider } from "@/src/context/LayerContext/LayerContext";

vi.mock("./useResolvedMedia", () => ({
  useResolvedMedia: () => ({
    status: "ready",
    url: "data:text/plain,original%20oversized%20field",
    contentLength: 2.5 * 1024 * 1024,
    refreshIfNeeded: async () => undefined,
  }),
}));

describe("MediaReferenceTag", () => {
  it("keeps focus on the media trigger when resolution starts", () => {
    const descriptor = classifyMediaValue(
      "@@@langfuseMedia:type=image/png|id=image|source=bytes@@@",
    );

    expect(descriptor).not.toBeNull();
    render(<MediaReferenceTag descriptor={descriptor!} />, {
      wrapper: LayerProvider,
    });

    const trigger = screen.getByRole("button", { name: "PNG 미디어" });
    trigger.focus();
    fireEvent.click(trigger);

    expect(trigger).toHaveFocus();
  });

  it("renders a field-limit media reference as an attachment", () => {
    const descriptor = classifyMediaValue(
      "@@@langfuseMedia:type=text/plain|id=oversized-field|source=field_size_limit@@@",
    );

    expect(descriptor).not.toBeNull();
    render(<MediaReferenceTag descriptor={descriptor!} />, {
      wrapper: LayerProvider,
    });

    const attachment = screen.getByRole("button", {
      name: "전체 값 첨부 미디어",
    });
    fireEvent.click(attachment);

    expect(
      screen.getByText(
        "값이 너무 커서 이 자리에서 다룰 수 없습니다. Langfuse가 자료를 받을 때 원래 값 전체를 첨부 파일로 저장했습니다.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "원본 열기" })).toBeInTheDocument();
    expect(screen.getByText("2.50 MB")).toBeInTheDocument();
  });
});
