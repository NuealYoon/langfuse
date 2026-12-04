import { fireEvent, render, screen } from "@testing-library/react";
import { ScoreDataTypeEnum } from "@langfuse/shared";
import { describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/src/components/ui/tooltip";
import { createEvaluatorSetupStore } from "@/src/features/evals/v2/store/evaluatorSetupStore/evaluatorSetupStore";
import { EvaluatorSetupFooter } from "./EvaluatorSetupFooter";

describe("EvaluatorSetupFooter", () => {
  it("does not allow saving a code evaluator with client validation errors", () => {
    const store = createEvaluatorSetupStore({
      initialEvaluator: null,
      initialType: "CODE",
      mode: "create",
    });
    store.getState().actions.setName("Invalid code evaluator");

    render(
      <TooltipProvider>
        <EvaluatorSetupFooter
          store={store}
          initialSnapshot=""
          isEditing={false}
          isSaving={false}
          nameAIAssistanceAvailable={false}
          codeValidation={{ isValid: false, isPending: false }}
          fallbackDecisionModel={null}
          onClose={vi.fn()}
          onSave={vi.fn()}
        />
      </TooltipProvider>,
    );

    expect(
      screen.getByRole("button", { name: "평가자 만들기" }),
    ).toBeDisabled();
  });

  it("explains that empty prompt messages block evaluator creation", async () => {
    const store = createEvaluatorSetupStore({
      initialEvaluator: null,
      initialType: "LLM_AS_JUDGE",
      mode: "create",
    });
    store.getState().actions.setName("LLM evaluator");
    store.getState().actions.setPromptMessage(0, { role: "user", content: "" });

    render(
      <TooltipProvider delayDuration={0}>
        <EvaluatorSetupFooter
          store={store}
          initialSnapshot=""
          isEditing={false}
          isSaving={false}
          nameAIAssistanceAvailable={false}
          codeValidation={null}
          fallbackDecisionModel={null}
          onClose={vi.fn()}
          onSave={vi.fn()}
        />
      </TooltipProvider>,
    );

    const createButton = screen.getByRole("button", {
      name: "평가자 만들기",
    });
    expect(createButton).toBeDisabled();

    fireEvent.focus(createButton.parentElement!);
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "저장하기 전에 모든 Prompt 메시지에 내용을 입력하세요.",
    );
  });

  it("explains that empty category names block evaluator creation", async () => {
    const store = createEvaluatorSetupStore({
      initialEvaluator: null,
      initialType: "LLM_AS_JUDGE",
      mode: "create",
    });
    store.getState().actions.setName("Categorical evaluator");
    store.getState().actions.setScoreOutput({
      dataType: ScoreDataTypeEnum.CATEGORICAL,
      scoreDescription: "Classify the response",
      reasoningDescription: "Explain the classification",
      choices: [{ label: "" }, { label: "" }],
      shouldAllowMultipleMatches: false,
      minValue: "",
      maxValue: "",
    });

    render(
      <TooltipProvider delayDuration={0}>
        <EvaluatorSetupFooter
          store={store}
          initialSnapshot=""
          isEditing={false}
          isSaving={false}
          nameAIAssistanceAvailable={false}
          codeValidation={null}
          fallbackDecisionModel={null}
          onClose={vi.fn()}
          onSave={vi.fn()}
        />
      </TooltipProvider>,
    );

    const createButton = screen.getByRole("button", {
      name: "평가자 만들기",
    });
    expect(createButton).toBeDisabled();

    fireEvent.focus(createButton.parentElement!);
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "분류 이름을 입력하세요.",
    );
  });
});
