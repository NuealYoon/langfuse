import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { type ReactNode } from "react";

import { DialogController } from "@/src/components/design-system/DialogController/DialogController";
import { TransferProjectDialog } from "@/src/features/projects/components/TransferProjectDialog";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import {
  hasOrganizationAccess,
  useHasOrganizationAccess,
} from "@/src/features/rbac/utils/checkOrganizationAccess";
import { api } from "@/src/utils/api";
import { useSession } from "next-auth/react";

type TransferProjectDialogControllerProps = {
  project: {
    id: string;
    name: string;
  };
  organization: {
    id: string;
    name: string;
  };
  children: (control: {
    disabled: { reason: string } | undefined;
    openDialog: () => void;
  }) => ReactNode;
};

export function TransferProjectDialogController({
  project,
  organization,
  children,
}: TransferProjectDialogControllerProps) {
  const capture = usePostHogClientCapture();
  const session = useSession();
  const hasAccess = useHasOrganizationAccess({
    organizationId: organization.id,
    scope: "projects:transfer_org",
  });
  const organizationsToTransferTo = (session.data?.user?.organizations ?? [])
    .filter((org) =>
      hasOrganizationAccess({
        session: session.data,
        organizationId: org.id,
        scope: "projects:transfer_org",
      }),
    )
    .filter((org) => org.id !== organization.id);

  const transferProject = api.projects.transfer.useMutation({
    onSuccess: async () => {
      showSuccessToast({
        operation: "project.transfer",
        title: "프로젝트를 옮겼습니다",
        description: "새 조직으로 옮겼습니다. 화면을 옮기는 중…",
      });
      await new Promise((resolve) => setTimeout(resolve, 5000));
      session.update();
      // Existing hard navigation is accepted during the Next.js 16.3 migration.
      // eslint-disable-next-line next-js/no-location-assign-relative-destination
      window.location.href = "/";
    },
  });

  const disabled = hasAccess
    ? undefined
    : { reason: "이 프로젝트를 옮길 권한이 없습니다." };

  const onConfirm = (organizationId: string) => {
    capture("project_settings:project_delete");
    transferProject.mutate({
      projectId: project.id,
      targetOrgId: organizationId,
    });
  };

  return (
    <DialogController
      renderDialog={() => (
        <TransferProjectDialog
          projectName={project.name}
          organizationName={organization.name}
          organizations={organizationsToTransferTo}
          isPending={transferProject.isPending}
          onConfirm={onConfirm}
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
}
