/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import Header from "@/src/components/layouts/header";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Switch } from "@/src/components/design-system/Switch/Switch";
import { AutomationForm } from "@/src/features/automations/components/AutomationForm";
import { WebhookSecretRender } from "@/src/features/automations/components/WebhookSecretRender";
import { ProjectNotificationChannelsList } from "@/src/features/notifications/components/ProjectNotificationChannelsList";
import { useProjectNotificationChannels } from "@/src/features/notifications/hooks/useProjectNotificationChannels";
import { cn } from "@/src/utils/tailwind";
import {
  ProjectNotificationEventTypeSchema,
  TriggerEventSource,
  type ActionTypes,
  type ProjectNotificationEventType,
} from "@langfuse/shared";

/** Project notifications route to webhooks, Slack or PagerDuty; GitHub dispatch is not wired for this event source. */
const PROJECT_NOTIFICATION_ACTION_TYPES: ActionTypes[] = [
  "WEBHOOK",
  "SLACK",
  "PAGERDUTY",
];

const NOTIFIED_EVENT_COPY: Record<
  ProjectNotificationEventType,
  { title: string; description: string }
> = {
  "blob-export-failed": {
    title: "Blob 저장소 내보내기 실패",
    description: "예약된 Blob 저장소 내보내기가 실패하면 보냅니다.",
  },
  "posthog-export-failed": {
    title: "PostHog 내보내기 실패",
    description:
      "주소에 연결할 수 없는 것처럼 설정이 잘못되어 PostHog 내보내기가 꺼지면 보냅니다.",
  },
  "evaluator-blocked": {
    title: "평가자가 꺼짐",
    description:
      "모델이나 LLM 연결이 지워진 것처럼 되돌릴 수 없는 오류로 평가자가 꺼지면 보냅니다.",
  },
};

/** NOTIFIED_EVENTS lists the toggleable project-notification events, in schema order. */
export const NOTIFIED_EVENTS = ProjectNotificationEventTypeSchema.options.map(
  (value) => ({ value, ...NOTIFIED_EVENT_COPY[value] }),
);

/**
 * ProjectNotificationChannels is the admin-only "Project Notifications"
 * settings section. It lists configured channels and delegates create/edit to
 * the shared <AutomationForm> scoped to the project-notification event source.
 */
export function ProjectNotificationChannels({
  projectId,
}: {
  projectId: string;
}) {
  const {
    channels,
    isLoading,
    mode,
    editingChannel,
    webhookSecret,
    isDeleting,
    isTogglingEvent,
    isEventEnabled,
    actions,
  } = useProjectNotificationChannels(projectId);

  const hasChannels = Boolean(channels?.length);

  return (
    <div>
      <Header title="프로젝트 알림" />
      <p className="text-muted-foreground mb-4 text-sm">
        프로젝트 알림을 정합니다. 채널 알림은 관리자 이메일과 함께 보냅니다.
      </p>

      {mode === "list" ? (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <ProjectNotificationChannelsList
              channels={channels}
              isLoading={isLoading}
              isDeleting={isDeleting}
              onAdd={actions.openCreate}
              onEdit={actions.openEdit}
              onDelete={actions.deleteChannel}
            />
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <h3 className="text-lg font-bold">이벤트</h3>
              <p className="text-muted-foreground text-sm">
                {hasChannels
                  ? "어떤 이벤트를 채널로 보낼지 고르세요."
                  : "프로젝트 알림을 받으려면 위에서 채널을 추가하세요."}
              </p>
            </div>
            {NOTIFIED_EVENTS.map((event) => (
              <div
                key={event.value}
                className="flex items-center justify-between gap-4 rounded-lg border p-4"
              >
                <div
                  className={cn(
                    "flex flex-col gap-0.5",
                    !hasChannels && "opacity-50",
                  )}
                >
                  <p className="text-base font-bold">{event.title}</p>
                  <p className="text-muted-foreground text-sm">
                    {event.description}
                  </p>
                </div>
                <Switch
                  checked={isEventEnabled(event.value)}
                  onCheckedChange={(checked) =>
                    actions.setEventEnabled(event.value, checked)
                  }
                  disabled={!hasChannels || isTogglingEvent}
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <AutomationForm
          key={editingChannel?.id ?? "create"}
          projectId={projectId}
          isEditing
          lockedEventSource={TriggerEventSource.ProjectNotification}
          allowedActionTypes={PROJECT_NOTIFICATION_ACTION_TYPES}
          automation={editingChannel ?? undefined}
          onSuccess={actions.onFormSuccess}
          onCancel={actions.closeForm}
        />
      )}

      {/* One-time webhook secret reveal after creating a webhook channel. */}
      <Dialog
        open={Boolean(webhookSecret)}
        onOpenChange={(open) => {
          if (!open) actions.dismissWebhookSecret();
        }}
      >
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Webhook 비밀 키를 만들었습니다</DialogTitle>
            <DialogDescription>
              아래 Webhook 비밀 키를 복사해 두세요. 한 번만 보입니다.
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            {webhookSecret && (
              <WebhookSecretRender webhookSecret={webhookSecret} />
            )}
          </DialogBody>
          <DialogFooter>
            <Button onClick={actions.dismissWebhookSecret}>
              {"비밀 키를 저장했습니다"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
