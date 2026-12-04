import { useRouter } from "next/router";
import { type ReactNode } from "react";

import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { api } from "@/src/utils/api";

export function DuplicateDatasetDialogController({
  children,
  datasetId,
  projectId,
}: {
  children: (control: {
    disabled: { reason: string } | undefined;
    openDialog: () => void;
  }) => ReactNode;
  datasetId: string;
  projectId: string;
}) {
  const router = useRouter();
  const hasAccess = useHasProjectAccess({
    projectId,
    scope: "datasets:CUD",
  });
  const duplicateDataset = api.datasets.duplicateDataset.useMutation();

  const disabled = hasAccess
    ? undefined
    : { reason: "이 데이터셋을 복제할 권한이 없습니다." };

  return (
    <ConfirmationDialogController
      title="데이터셋을 복제할까요?"
      text="데이터셋과 그 항목을 모두 복사해 새로 만듭니다."
      confirmLabel="데이터셋 복제"
      variant="default"
      disabled={!hasAccess}
      loading={duplicateDataset.isPending}
      onConfirm={async () => {
        const { id } = await duplicateDataset.mutateAsync({
          projectId,
          datasetId,
        });
        router.push(`/project/${projectId}/datasets/${id}/items`);
      }}
    >
      {({ openDialog }) =>
        children({
          disabled,
          openDialog: () => {
            if (hasAccess) openDialog();
          },
        })
      }
    </ConfirmationDialogController>
  );
}
