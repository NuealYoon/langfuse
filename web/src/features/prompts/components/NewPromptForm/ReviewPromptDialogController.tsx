import React from "react";
import { type Prompt } from "@langfuse/shared";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { DialogController } from "@/src/components/design-system/DialogController/DialogController";
import DiffViewer from "@/src/components/DiffViewer";
import { type NewPromptFormSchemaType } from "./validation";

type ReviewPromptDialogControllerProps = {
  initialPrompt: Prompt;
  isLoading: boolean;
  children: (control: { openDialog: () => void }) => React.ReactNode;
  onConfirm: () => void;
  getNewPromptValues: () => NewPromptFormSchemaType;
};

const formatMessages = (messages: any[], excludeKeys: string[] = []) => {
  return JSON.stringify(
    messages.map((m) =>
      Object.fromEntries(
        Object.entries(m)
          .filter(
            ([k]) =>
              !excludeKeys.includes(k) &&
              (k !== "type" || m.type === "placeholder"),
          )
          .sort(([a], [b]) => a.localeCompare(b)),
      ),
    ),
    null,
    2,
  );
};

export const ReviewPromptDialogController: React.FC<
  ReviewPromptDialogControllerProps
> = (props) => {
  const { initialPrompt, children, getNewPromptValues, onConfirm, isLoading } =
    props;

  return (
    <DialogController<NewPromptFormSchemaType>
      renderDialog={({ state }) => {
        const initialPromptContent =
          initialPrompt.type === "text"
            ? (initialPrompt.prompt as string)
            : formatMessages(initialPrompt.prompt as any[]);

        const newPromptContent =
          initialPrompt.type === "text"
            ? (state.textPrompt ?? "")
            : formatMessages(state.chatPrompt ?? [], ["id"]);

        const newConfig = JSON.stringify(JSON.parse(state.config), null, 2);

        return (
          <Dialog
            size="xxl"
            title="바뀐 Prompt 확인"
            closeLabel="취소"
            actions={[
              {
                label: state.isActive
                  ? "새 버전을 저장하고 production으로 올리기"
                  : "새 버전 저장",
                loading: isLoading,
                onClick: onConfirm,
                variant: state.isActive ? "destructive" : "default",
              },
            ]}
          >
            <Dialog.Body>
              <p className="font-bold">{initialPrompt.name}</p>
              <div>
                <h3 className="mb-2 text-base font-bold">내용</h3>
                <DiffViewer
                  oldString={initialPromptContent}
                  newString={newPromptContent}
                  oldLabel={`이전 내용 (v${initialPrompt.version})`}
                  newLabel="새 내용 (저장 전)"
                />
              </div>
              <div>
                <h3 className="mb-2 text-base font-bold">설정</h3>
                <DiffViewer
                  oldString={JSON.stringify(initialPrompt.config, null, 2)}
                  newString={newConfig ?? "failed"}
                  oldLabel={`이전 설정 (v${initialPrompt.version})`}
                  newLabel="새 설정 (저장 전)"
                />
              </div>
            </Dialog.Body>
          </Dialog>
        );
      }}
    >
      {({ openDialog }) =>
        children({
          openDialog: () => openDialog(getNewPromptValues()),
        })
      }
    </DialogController>
  );
};
