/* eslint-disable @repo/prefer-stories-over-client-tests */
import { fireEvent, render, screen } from "@testing-library/react";
import { EvalTemplateTypeEnum } from "@langfuse/shared";

import { TooltipProvider } from "@/src/components/ui/tooltip";
import { EvaluatorVersionHistorySheet } from "./EvaluatorVersionHistorySheet";
import type { EvaluatorVersion } from "./types";

const currentVersion = {
  id: "version-2",
  version: 2,
  createdAt: new Date(),
  type: EvalTemplateTypeEnum.LLM_AS_JUDGE,
  sourceCode: null,
  sourceCodeLanguage: null,
  promptMessages: [{ role: "user" as const, content: "Current prompt" }],
  provider: "openai",
  model: "gpt-4.1-mini",
  modelParams: null,
  vars: [],
  variableMapping: null,
  outputDefinition: null,
  createdByUser: { name: "Ada Lovelace", email: "ada@example.com" },
} satisfies EvaluatorVersion;

const oldVersion = {
  ...currentVersion,
  id: "version-1",
  version: 1,
  promptMessages: [{ role: "user" as const, content: "Old prompt" }],
};

describe("EvaluatorVersionHistorySheet", () => {
  it("keeps version interactions local and confirms before restoring", () => {
    const onRestoreVersion = vi.fn();
    const onOpenChange = vi.fn();
    const onVersionExpansionChange = vi.fn();

    render(
      <TooltipProvider>
        <EvaluatorVersionHistorySheet
          open
          onOpenChange={onOpenChange}
          evaluatorName="Answer quality"
          versions={[currentVersion, oldVersion]}
          currentVersionId={currentVersion.id}
          defaultModel={null}
          onVersionExpansionChange={onVersionExpansionChange}
          onRestoreVersion={onRestoreVersion}
          isLoading={false}
          hasMore={false}
          isLoadingMore={false}
          onLoadMore={vi.fn()}
        />
      </TooltipProvider>,
    );

    expect(screen.getByText("버전 1").parentElement).toHaveClass(
      "items-center",
    );
    expect(
      screen.queryByRole("button", { name: "버전 2(으)로 되돌리기" }),
    ).not.toBeInTheDocument();

    const oldVersionTrigger = screen.getByTitle("버전 1에 저장된 내용 보기");
    fireEvent.click(oldVersionTrigger);
    expect(oldVersionTrigger).toHaveAttribute("aria-expanded", "true");
    expect(onVersionExpansionChange).toHaveBeenCalledWith(oldVersion.id);

    fireEvent.click(
      screen.getByRole("button", { name: "버전 1(으)로 되돌리기" }),
    );

    expect(onRestoreVersion).not.toHaveBeenCalled();
    expect(
      screen.getByText(
        `지금 평가자 내용을 버전 1의 내용으로 바꿉니다. 「바뀐 내용 저장」을 눌러야 저장됩니다.`,
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "취소" }));
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByText("평가자 버전")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "버전 1(으)로 되돌리기" }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "이 버전으로 되돌리기" }),
    );

    expect(onRestoreVersion).toHaveBeenCalledWith(oldVersion);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
