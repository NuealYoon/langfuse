import { useRouter } from "next/router";
import { type ReactNode, useMemo, useState } from "react";

import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";
import { useHasEntitlement } from "@/src/features/entitlements/hooks";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { api } from "@/src/utils/api";

export function DeleteTraceDialogController({
  projectId,
  traceId,
  traceName,
  redirectUrl,
  onAfterDelete,
  children,
}: {
  projectId: string;
  traceId: string;
  traceName?: string | null;
  redirectUrl?: string;
  onAfterDelete?: (deletedTraceId: string) => void;
  children: (control: {
    disabled: { reason: string } | undefined;
    openDialog: () => void;
  }) => ReactNode;
}) {
  const router = useRouter();
  const capture = usePostHogClientCapture();
  const utils = api.useUtils();
  const [isDeleted, setIsDeleted] = useState(false);
  const hasAccess = useHasProjectAccess({ projectId, scope: "traces:delete" });
  const hasEntitlement = useHasEntitlement("trace-deletion");
  const deleteMutation = api.traces.deleteMany.useMutation();

  const disabled = useMemo(() => {
    if (!hasAccess) {
      return { reason: "이 Trace를 지울 권한이 없습니다." };
    }
    if (!hasEntitlement) {
      return { reason: "지금 요금제에서는 Trace를 지울 수 없습니다." };
    }
    return undefined;
  }, [hasAccess, hasEntitlement]);

  return (
    <ConfirmationDialogController<{
      projectId: string;
      traceId: string;
      traceName?: string | null;
      redirectUrl?: string;
      onAfterDelete?: (deletedTraceId: string) => void;
    }>
      title={(target) =>
        `Trace ${target.traceName || target.traceId}을(를) 지울까요?`
      }
      text="되돌릴 수 없습니다. 이 Trace의 자료를 모두 지웁니다. 프로젝트 기본 설정이면 모든 사용자에게서 지워집니다."
      confirmationText={(target) => target.traceName || ""}
      confirmLabel="Trace 지우기"
      variant="destructive"
      loading={deleteMutation.isPending || isDeleted}
      error={deleteMutation.error?.message}
      onConfirm={async (target) => {
        await deleteMutation.mutateAsync({
          traceIds: [target.traceId],
          projectId: target.projectId,
        });
        setIsDeleted(true);
        showSuccessToast({
          operation: "trace.delete",
          title: "Trace를 지웠습니다",
          description:
            "고른 Trace를 지웁니다. 뒤에서 따로 지우므로 최대 24시간 동안 보일 수 있습니다.",
        });
        capture("trace:delete", { source: "trace" });
        if (target.redirectUrl) {
          router.push(target.redirectUrl).catch(() => undefined);
          return;
        }
        utils.invalidate();
        target.onAfterDelete?.(target.traceId);
      }}
    >
      {({ openDialog }) =>
        children({
          disabled,
          openDialog: () => {
            capture("trace:delete_form_open", { source: "trace detail" });
            setIsDeleted(false);
            deleteMutation.reset();
            openDialog({
              projectId,
              traceId,
              traceName,
              redirectUrl,
              onAfterDelete,
            });
          },
        })
      }
    </ConfirmationDialogController>
  );
}
