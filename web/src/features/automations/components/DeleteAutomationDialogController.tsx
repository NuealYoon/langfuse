import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import type * as React from "react";

import { DialogController } from "@/src/components/design-system/DialogController/DialogController";
import { api } from "@/src/utils/api";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { DeleteAutomationDialog } from "./DeleteAutomationDialog";

type DeleteAutomationDialogControllerProps = {
  projectId: string;
  automationId: string;
  onSuccess?: () => void;
  children: (control: {
    disabled: { reason: string } | undefined;
    openDialog: () => void;
  }) => React.ReactNode;
};

export const DeleteAutomationDialogController = ({
  projectId,
  automationId,
  onSuccess,
  children,
}: DeleteAutomationDialogControllerProps) => {
  const utils = api.useUtils();
  const hasAccess = useHasProjectAccess({
    projectId,
    scope: "automations:CUD",
  });

  const deleteAutomationMutation = api.automations.deleteAutomation.useMutation(
    {
      onSuccess: () => {
        showSuccessToast({
          operation: "automation.delete",
          title: "자동 실행을 지웠습니다",
          description: "자동 실행이 완전히 지워졌습니다.",
        });

        onSuccess?.();

        utils.automations.invalidate();
      },
    },
  );

  const disabled = hasAccess
    ? undefined
    : { reason: "이 자동 실행을 지울 권한이 없습니다." };

  const handleDelete = async (closeDialog: () => void) => {
    try {
      await deleteAutomationMutation.mutateAsync({
        projectId,
        automationId,
      });
      closeDialog();
    } catch {
      // The tRPC error handler owns mutation failures; keep the dialog open.
    }
  };

  return (
    <DialogController
      renderDialog={({ closeDialog }) => (
        <DeleteAutomationDialog
          isPending={deleteAutomationMutation.isPending}
          onConfirm={() => handleDelete(closeDialog)}
        />
      )}
    >
      {({ openDialog }) =>
        children({
          disabled,
          openDialog: () => {
            if (!hasAccess) return;
            openDialog();
          },
        })
      }
    </DialogController>
  );
};
