import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import {
  DeleteDatasetDialog,
  type DeleteDatasetDialogDataProps,
} from "@/src/features/datasets/components/DeleteDatasetDialog";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { type ReactNode } from "react";

export type DeleteDatasetDialogSource = "dataset" | "table-single-row";

export function DeleteDatasetDialogController({
  children,
  source,
  ...props
}: DeleteDatasetDialogDataProps & {
  source: DeleteDatasetDialogSource;
  children: (control: {
    disabled: { reason: string } | undefined;
    openDialog: () => void;
  }) => ReactNode;
}) {
  const capture = usePostHogClientCapture();
  const hasAccess = useHasProjectAccess({
    projectId: props.projectId,
    scope: "datasets:CUD",
  });

  const disabled = hasAccess
    ? undefined
    : { reason: "이 데이터셋을 지울 권한이 없습니다." };

  return (
    <DeleteDatasetDialog {...props}>
      {({ openDialog }) =>
        children({
          disabled,
          openDialog: () => {
            if (!hasAccess) return;

            openDialog();
            capture("datasets:delete_form_open", { source });
          },
        })
      }
    </DeleteDatasetDialog>
  );
}
