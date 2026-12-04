/* eslint-disable @repo/prefer-stories-over-client-tests */
import { fireEvent, render, screen } from "@testing-library/react";
import { TooltipProvider } from "@/src/components/ui/tooltip";
import { EvaluatorSavedDialog } from "./EvaluatorSavedDialog";

const renderDialog = () => {
  const onDismiss = vi.fn();
  const onSecondaryAction = vi.fn();
  const onModeChange = vi.fn();

  render(
    <TooltipProvider>
      <EvaluatorSavedDialog
        open
        mode="test-filters"
        modeContentByMode={{
          "test-filters": null,
          "different-scope": null,
        }}
        backfillContent={null}
        costSummary={null}
        canSubmit
        isSubmitting={false}
        primaryActionLabel="Execute"
        onModeChange={onModeChange}
        onDismiss={onDismiss}
        onSecondaryAction={onSecondaryAction}
        onPrimaryAction={vi.fn()}
      />
    </TooltipProvider>,
  );

  return { onDismiss, onSecondaryAction, onModeChange };
};

describe("EvaluatorSavedDialog", () => {
  it("selects an inactive mode when its card is clicked", () => {
    const { onModeChange } = renderDialog();

    fireEvent.click(
      screen.getByText("있는 규칙에 붙이거나 새 규칙을 만듭니다."),
    );

    expect(onModeChange).toHaveBeenCalledWith("different-scope");
  });

  it("treats the close button as a passive dismissal", () => {
    const { onDismiss, onSecondaryAction } = renderDialog();

    fireEvent.click(screen.getAllByRole("button", { name: "닫기" })[0]);

    expect(onDismiss).toHaveBeenCalledOnce();
    expect(onSecondaryAction).not.toHaveBeenCalled();
  });

  it("treats Skip execution as an explicit secondary action", () => {
    const { onDismiss, onSecondaryAction } = renderDialog();

    fireEvent.click(screen.getByRole("button", { name: "실행하지 않기" }));

    expect(onSecondaryAction).toHaveBeenCalledOnce();
    expect(onDismiss).not.toHaveBeenCalled();
  });
});
