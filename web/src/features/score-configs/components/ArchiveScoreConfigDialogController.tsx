import type * as React from "react";
import { useState } from "react";

import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { useEmptyScoreConfigs } from "@/src/features/scores/hooks/useEmptyConfigs";
import { api } from "@/src/utils/api";

export type ArchiveScoreConfigState = {
  id: string;
  isArchived: boolean;
  name: string;
};

export const ArchiveScoreConfigDialogController = ({
  children,
  projectId,
}: {
  children: (control: {
    disabled: { reason: string } | undefined;
    openDialog: (config: ArchiveScoreConfigState) => void;
  }) => React.ReactNode;
  projectId: string;
}) => {
  const [selectedConfig, setSelectedConfig] =
    useState<ArchiveScoreConfigState | null>(null);
  const capture = usePostHogClientCapture();
  const { emptySelectedConfigIds, setEmptySelectedConfigIds } =
    useEmptyScoreConfigs();
  const hasAccess = useHasProjectAccess({
    projectId,
    scope: "scoreConfigs:CUD",
  });
  const utils = api.useUtils();
  const mutation = api.scoreConfigs.update.useMutation({
    onSuccess: () => utils.scoreConfigs.invalidate(),
  });
  const disabled = hasAccess
    ? undefined
    : { reason: "이 점수 설정을 보관할 권한이 없습니다." };

  return (
    <ConfirmationDialogController
      title={selectedConfig?.isArchived ? "설정 되살리기" : "설정 보관"}
      text={
        selectedConfig?.isArchived
          ? `지금 보관된 설정입니다. 사람 평가에서 「${selectedConfig.name}」을(를) 다시 쓰려면 되살리세요.`
          : `지금 쓰는 설정입니다. 사람 평가에서 「${selectedConfig?.name ?? "이 설정"}」을(를) 더 쓰지 않으려면 보관하세요. 지난 점수는 계속 보이며 지울 수 있습니다. 설정은 언제든 되살릴 수 있습니다.`
      }
      confirmLabel="확인"
      variant={selectedConfig?.isArchived ? "default" : "destructive"}
      loading={mutation.isPending}
      onConfirm={async () => {
        if (!selectedConfig) return;

        await mutation.mutateAsync({
          projectId,
          id: selectedConfig.id,
          isArchived: !selectedConfig.isArchived,
        });
        setEmptySelectedConfigIds(
          emptySelectedConfigIds.filter((id) => id !== selectedConfig.id),
        );
        capture("score_configs:archive_form_submit");
      }}
    >
      {({ openDialog }) =>
        children({
          disabled,
          openDialog: (config) => {
            setSelectedConfig(config);
            capture("score_configs:archive_form_open");
            openDialog();
          },
        })
      }
    </ConfirmationDialogController>
  );
};
