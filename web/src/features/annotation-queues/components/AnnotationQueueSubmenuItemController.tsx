import { type AnnotationQueueObjectType } from "@langfuse/shared";
import { ListPlus, PlusIcon } from "@langfuse/icons";
import { useSession } from "next-auth/react";
import { type ReactNode, useCallback, useMemo } from "react";

import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";
import { type DropdownMenuItemDefinition } from "@/src/components/design-system/DropdownMenu/DropdownMenu";
import { AnnotationQueueFormDialogController } from "@/src/features/annotation-queues/components/AnnotationQueueFormDialogController";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { type AnalyticsData } from "@/src/features/scores/types";
import { api, reportNonTrpcError } from "@/src/utils/api";

type QueueRemoval = {
  itemId: string;
  queueName: string;
};

type AnnotationQueueSubmenuItemControllerProps = {
  projectId: string;
  objectId: string;
  objectType: AnnotationQueueObjectType;
  analyticsData: Pick<AnalyticsData, "source" | "isV4">;
  children: (control: {
    item: DropdownMenuItemDefinition;
    totalCount: number;
  }) => ReactNode;
};

const TARGET_TYPE_BY_OBJECT_TYPE = {
  TRACE: "trace",
  OBSERVATION: "observation",
  SESSION: "session",
} as const;

function getQueueAnalyticsContext(
  objectType: AnnotationQueueObjectType,
  analyticsData: Pick<AnalyticsData, "source" | "isV4">,
) {
  return {
    ...analyticsData,
    type: objectType === "SESSION" ? ("session" as const) : ("trace" as const),
    targetType: TARGET_TYPE_BY_OBJECT_TYPE[objectType],
    objectType,
    queueCount: 1,
  };
}

export function AnnotationQueueSubmenuItemController(
  props: AnnotationQueueSubmenuItemControllerProps,
) {
  const { projectId, objectId, objectType, analyticsData } = props;
  const capture = usePostHogClientCapture();
  const utils = api.useUtils();
  const removeFromQueueMutation =
    api.annotationQueueItems.deleteMany.useMutation();

  return (
    <AnnotationQueueFormDialogController
      projectId={projectId}
      mode="create"
      onSuccess={() => undefined}
    >
      {({ disabled: createQueueDisabled, openDialog: openQueueDialog }) => (
        <ConfirmationDialogController<QueueRemoval>
          title="사람 평가 목록에서 빼기"
          text={({ queueName }) => `이 항목을 "${queueName}" 목록에서 뺄까요?`}
          confirmLabel="빼기"
          variant="destructive"
          loading={removeFromQueueMutation.isPending}
          error={removeFromQueueMutation.error?.message}
          onConfirm={async ({ itemId }) => {
            const result = await removeFromQueueMutation.mutateAsync({
              projectId,
              itemIds: [itemId],
            });
            if (result.deletedCount > 0) {
              capture(
                "annotation_queues:item_removed",
                getQueueAnalyticsContext(objectType, analyticsData),
              );
            }
            await utils.annotationQueues.byObjectId.invalidate({
              projectId,
              objectId,
              objectType,
            });
          }}
        >
          {({ openDialog: openRemoveQueueDialog }) => (
            <AnnotationQueueSubmenuItemControllerContent
              {...props}
              createQueueDisabled={createQueueDisabled}
              openQueueDialog={openQueueDialog}
              openRemoveQueueDialog={openRemoveQueueDialog}
            />
          )}
        </ConfirmationDialogController>
      )}
    </AnnotationQueueFormDialogController>
  );
}

function AnnotationQueueSubmenuItemControllerContent({
  projectId,
  objectId,
  objectType,
  analyticsData,
  children,
  createQueueDisabled,
  openQueueDialog,
  openRemoveQueueDialog,
}: AnnotationQueueSubmenuItemControllerProps & {
  createQueueDisabled: { reason: string } | undefined;
  openQueueDialog: () => void;
  openRemoveQueueDialog: (queueRemoval: QueueRemoval) => void;
}) {
  const capture = usePostHogClientCapture();
  const session = useSession();
  const queues = api.annotationQueues.byObjectId.useQuery(
    { projectId, objectId, objectType },
    {
      enabled:
        session.status === "authenticated" &&
        Boolean(projectId) &&
        Boolean(objectId),
    },
  );
  const utils = api.useUtils();
  const addToQueueMutation = api.annotationQueueItems.createMany.useMutation();
  const hasAnnotationQueueAccess = useHasProjectAccess({
    projectId,
    scope: "annotationQueues:CUD",
  });

  const handleQueueItemToggle = useCallback(
    async (queueId: string, queueName: string, itemId?: string) => {
      try {
        if (!itemId) {
          const result = await addToQueueMutation.mutateAsync({
            projectId,
            objectIds: [objectId],
            objectType,
            queueId,
          });
          if (result.createdCount > 0) {
            capture(
              "annotation_queues:item_added",
              getQueueAnalyticsContext(objectType, analyticsData),
            );
          }
        } else {
          openRemoveQueueDialog({ itemId, queueName });
          return;
        }

        await utils.annotationQueues.byObjectId.invalidate({
          projectId,
          objectId,
          objectType,
        });
      } catch (error) {
        reportNonTrpcError(error, "annotation-queues");
      }
    },
    [
      addToQueueMutation,
      analyticsData,
      capture,
      objectId,
      objectType,
      openRemoveQueueDialog,
      projectId,
      utils.annotationQueues,
    ],
  );

  const queuesAreLoading =
    session.status !== "authenticated" || queues.isLoading;

  const item = useMemo<DropdownMenuItemDefinition>(
    () => ({
      type: "submenu",
      id: "annotation-queue",
      title: "사람 평가 목록",
      icon: ListPlus,
      search: { placeholder: "사람 평가 목록 찾기…" },
      disabled:
        !hasAnnotationQueueAccess || queuesAreLoading
          ? {
              reason: !hasAnnotationQueueAccess
                ? "사람 평가 목록에 항목을 추가할 권한이 없습니다."
                : "사람 평가 목록을 불러오는 중입니다.",
            }
          : undefined,
      items: queuesAreLoading
        ? [{ id: "queues-loading", type: "loading" }]
        : [
            ...(queues.data?.queues ?? []).map((queue) => ({
              type: "checkbox" as const,
              id: queue.id,
              title: queue.name,
              checked: Boolean(queue.itemId),
              closeOnCheckedChange: Boolean(queue.itemId),
              onCheckedChange: () => {
                handleQueueItemToggle(queue.id, queue.name, queue.itemId).catch(
                  () => undefined,
                );
              },
            })),
            ...((queues.data?.queues.length ?? 0) === 0
              ? [
                  {
                    id: "no-queues",
                    type: "item" as const,
                    title: "목록이 없습니다",
                    disabled: {
                      reason: "사람 평가 목록이 없습니다.",
                    },
                    onClick: () => undefined,
                  },
                ]
              : []),
            ...(createQueueDisabled === undefined
              ? [
                  {
                    id: "queues-separator",
                    type: "separator" as const,
                  },
                  {
                    id: "create-queue",
                    type: "item" as const,
                    title: "새 목록 만들기",
                    icon: PlusIcon,
                    onClick: openQueueDialog,
                  },
                ]
              : []),
          ],
    }),
    [
      createQueueDisabled,
      handleQueueItemToggle,
      hasAnnotationQueueAccess,
      openQueueDialog,
      queues.data?.queues,
      queuesAreLoading,
    ],
  );

  return children({ item, totalCount: queues.data?.totalCount ?? 0 });
}
