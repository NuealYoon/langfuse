/* eslint-disable no-nested-ternary */
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { Button } from "@/src/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { Separator } from "@/src/components/ui/separator";
import { Switch } from "@/src/components/design-system/Switch/Switch";
import { useRouter } from "next/router";
import { z } from "zod";
import { type Control, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { api } from "@/src/utils/api";
import {
  type AutomationDomain,
  type ActionTypes,
  ActionTypeSchema,
  type FilterState,
  type JobConfigState,
  ProjectNotificationEventTypeSchema,
  TriggerEventSource,
  TriggerEventSourceSchema,
  webhookActionFilterOptions,
} from "@langfuse/shared";
import {
  PagerDutyRegionSchema,
  PagerDutyRoutingKeySchema,
} from "@langfuse/shared/pagerduty";
import { InlineFilterBuilder } from "@/src/features/filters/components/filter-builder";
import { MultiSelect } from "@/src/features/filters/components/MultiSelect";
import { DeleteAutomationDialogController } from "./DeleteAutomationDialogController";
import { useLangfuseCloudRegion } from "@/src/features/organizations/hooks";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { ActionHandlerRegistry } from "@/src/features/automations/components/actions/ActionHandlerRegistry";
import { actionTypeLabel } from "@/src/features/automations/actionTypeLabels";
import { webhookSchema } from "./actions/WebhookActionForm";
import { Alert } from "@/src/components/design-system/Alert/Alert";
import Link from "next/link";
import { Info } from "@langfuse/icons";
import { useVersionFilterOptions } from "../hooks/useVersionFilterOptions";

// Define Slack action schema
const slackSchema = z.object({
  channelId: z.string().min(1, "채널을 고르세요"),
  channelName: z.string().min(1, "채널 이름을 적으세요"),
  messageTemplate: z.string().optional(),
});

// Define GitHub Dispatch action schema
const githubDispatchSchema = z.object({
  url: z.url("올바른 URL이 아닙니다"),
  eventType: z.string().min(1, "이벤트 종류를 적으세요").max(100),
  githubToken: z.string(),
  displayGitHubToken: z.string().optional(),
  originalUrl: z.string().optional(),
});

// Define PagerDuty action schema; an empty routing key keeps the stored one on edit
const pagerDutySchema = z.object({
  routingKey: z.union([z.literal(""), PagerDutyRoutingKeySchema]),
  displayRoutingKey: z.string().optional(),
  region: PagerDutyRegionSchema,
});

/** versionEventActionDefaults is the default eventAction set for a fresh version-source automation. */
const versionEventActionDefaults: string[] = ["created", "updated", "deleted"];

/** projectNotificationName derives the auto-generated channel name from the destination — the name field is hidden for this source. */
const projectNotificationName = (data: FormValues): string => {
  // Automation names are visible to every project member, so they must not
  // carry Slack channel names (private ones are only for channel members).
  if (data.actionType === "SLACK") return "Slack";
  if (data.actionType === "PAGERDUTY") return "PagerDuty";
  if (data.actionType === "WEBHOOK") {
    try {
      return `Webhook ${new URL(data.webhook.url).hostname}`;
    } catch {
      return "Webhook";
    }
  }
  return "Project notification";
};

/** CreateAutomationPrefill pre-fills the create-automation form from a deep link. */
export type CreateAutomationPrefill = {
  eventSource?: TriggerEventSource;
  filter?: FilterState;
  actionType?: ActionTypes;
  /** redirectUrl is a same-origin path the caller wants to return to after the automation is saved. */
  redirectUrl?: string;
};

/** isSameOriginRedirect resolves a candidate URL against the current Next-rendered origin and accepts it only if the resulting origin still matches; falls back to path-only validation during SSR where `window` is absent. */
const isSameOriginRedirect = (url: string): boolean => {
  if (url.startsWith("//")) return false;
  if (typeof window === "undefined") {
    // Without window we cannot resolve absolute URLs; trust relative paths only.
    return url.startsWith("/") && !url.includes("\\");
  }
  try {
    const resolved = new URL(url, window.location.origin);
    return resolved.origin === window.location.origin;
  } catch {
    return false;
  }
};

/** safeRedirectPath defends against open-redirect by requiring the URL to resolve back to the current origin. */
const safeRedirectPath = z.string().refine(isSameOriginRedirect, {
  message: "redirectUrl은 같은 사이트의 주소여야 합니다",
});

/** createAutomationPrefillSchema validates a decoded prefill payload. */
const createAutomationPrefillSchema = z.object({
  eventSource: TriggerEventSourceSchema.optional(),
  filter: z.array(z.any()).optional(),
  actionType: ActionTypeSchema.optional(),
  redirectUrl: safeRedirectPath.optional(),
});

/** parseCreateAutomationPrefill decodes a base64url JSON blob into a typed prefill; returns {} when absent or malformed. */
export const parseCreateAutomationPrefill = (
  raw: string | null | undefined,
): CreateAutomationPrefill => {
  if (!raw) return {};
  try {
    const padded = raw.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const decoded = new TextDecoder().decode(bytes);
    const result = createAutomationPrefillSchema.safeParse(JSON.parse(decoded));
    return result.success ? (result.data as CreateAutomationPrefill) : {};
  } catch {
    return {};
  }
};

// Define schemas for form validation
const baseFormSchema = z.object({
  name: z.string().min(1, "이름을 적으세요").max(100),
  eventSource: z.string().min(1, "이벤트가 생기는 곳을 고르세요"),
  eventAction: z.array(z.string()),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  filter: z.array(z.any()).optional(),
});

const formSchema = z
  .discriminatedUnion("actionType", [
    baseFormSchema.extend({
      actionType: z.literal("WEBHOOK"),
      webhook: webhookSchema,
    }),
    baseFormSchema.extend({
      actionType: z.literal("SLACK"),
      slack: slackSchema,
    }),
    baseFormSchema.extend({
      actionType: z.literal("GITHUB_DISPATCH"),
      githubDispatch: githubDispatchSchema,
    }),
    baseFormSchema.extend({
      actionType: z.literal("PAGERDUTY"),
      pagerDuty: pagerDutySchema,
    }),
  ])
  .superRefine((data, ctx) => {
    // Prompt and skill triggers require at least one event action; monitor and
    // project-notification sources don't use this field (project-notification
    // triggers are match-all).
    if (
      (data.eventSource === TriggerEventSource.Prompt ||
        data.eventSource === TriggerEventSource.Skill) &&
      data.eventAction.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["eventAction"],
        message: "이벤트 동작을 하나 이상 고르세요",
      });
    }
  });

type FormValues = z.infer<typeof formSchema>;

/** EventSourceField renders the trigger source picker and routes changes through onSourceChange so the parent can reset dependent fields. */
const EventSourceField = ({
  control,
  onSourceChange,
  disabled,
}: {
  control: Control<FormValues>;
  onSourceChange: (value: TriggerEventSource) => void;
  disabled: boolean;
}) => {
  const { isLangfuseCloud } = useLangfuseCloudRegion();
  return (
    <FormField
      control={control}
      name="eventSource"
      render={({ field }) => (
        <FormItem>
          <FormLabel>이벤트가 생기는 곳</FormLabel>
          <Select
            onValueChange={(value) =>
              onSourceChange(value as TriggerEventSource)
            }
            value={field.value}
            disabled={disabled}
          >
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder="이벤트가 생기는 곳 고르기" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              <SelectItem value={TriggerEventSource.Prompt}>Prompt</SelectItem>
              <SelectItem value={TriggerEventSource.Skill}>Skill</SelectItem>
              {(isLangfuseCloud ||
                field.value === TriggerEventSource.Monitor) && (
                <SelectItem value={TriggerEventSource.Monitor}>알림</SelectItem>
              )}
              <SelectItem disabled={true} value="planned">
                더 나올 예정입니다…
              </SelectItem>
            </SelectContent>
          </Select>
          <FormDescription>
            이 자동 실행을 시작하게 하는 이벤트입니다.
          </FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

/** VersionTriggerFields renders the eventAction picker and inline filter builder for prompt and skill automations. */
const VersionTriggerFields = ({
  projectId,
  eventSource,
  control,
  disabled,
}: {
  projectId: string;
  eventSource: TriggerEventSource;
  control: Control<FormValues>;
  disabled: boolean;
}) => {
  const [optionsOpened, setOptionsOpened] = React.useState(false);
  const isSkill = eventSource === TriggerEventSource.Skill;
  const resource = isSkill ? "Skill" : "Prompt";
  const { filterOptions, isFetching: optionsLoading } = useVersionFilterOptions(
    {
      projectId,
      eventSource,
      enabled: optionsOpened,
    },
  );

  return (
    <>
      <FormField
        control={control}
        name="eventAction"
        render={({ field }) => (
          <FormItem>
            <FormLabel>이벤트 동작</FormLabel>
            <FormControl>
              <MultiSelect
                title="이벤트 동작"
                label="동작"
                values={field.value}
                onValueChange={field.onChange}
                options={[
                  {
                    value: "created",
                    description: `${resource}의 새 버전을 만들 때마다`,
                  },
                  {
                    value: "updated",
                    description: `${resource} 버전의 태그나 이름표를 고칠 때마다`,
                  },
                  {
                    value: "deleted",
                    description: `${resource} 버전을 지울 때마다`,
                  },
                ]}
                className="my-0 w-auto overflow-hidden"
                disabled={disabled}
                labelTruncateCutOff={4}
              />
            </FormControl>
            <FormDescription>
              이 자동 실행을 시작하게 하는 동작입니다.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="filter"
        render={({ field }) => (
          <FormItem>
            <FormLabel>필터</FormLabel>
            <FormControl>
              <InlineFilterBuilder
                columns={webhookActionFilterOptions(filterOptions)}
                columnsWithCustomSelect={["labels", "tags"]}
                loadingOptionColumns={optionsLoading ? ["labels", "tags"] : []}
                onOptionsOpen={(columnId) => {
                  if (columnId === "labels" || columnId === "tags") {
                    setOptionsOpened(true);
                  }
                }}
                filterState={field.value || []}
                onChange={field.onChange}
                disabled={disabled}
              />
            </FormControl>
            <FormDescription>
              조건을 추가해 언제 시작할지 좁히세요.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};

/** MonitorTriggerFields renders an info card explaining that monitors connect to this automation via the create-monitor page. */
const MonitorTriggerFields = ({ projectId }: { projectId: string }) => (
  <Alert icon={Info}>
    <Alert.Title>알림과 잇는 방법</Alert.Title>
    <Alert.Description>
      이 자동 실행을 알림에 붙이려면{" "}
      <Link
        href={`/project/${projectId}/alerts/new`}
        className="text-primary underline underline-offset-2"
      >
        알림 만들기 화면
      </Link>
      을 이용하세요.
    </Alert.Description>
  </Alert>
);

interface AutomationFormProps {
  projectId: string;
  onSuccess?: (
    automationId?: string,
    webhookSecret?: string,
    actionType?: "WEBHOOK" | "GITHUB_DISPATCH",
  ) => void;
  onCancel?: () => void;
  /** automation is the existing record being edited. Mutually exclusive with prefill in practice. */
  automation?: AutomationDomain;
  isEditing?: boolean;
  /** prefill is the pre-parsed deep-link payload (decoded by the caller). Ignored when automation is set. */
  prefill?: CreateAutomationPrefill | null;
  /** lockedEventSource fixes the trigger source and hides the source picker (e.g. the project-notifications settings section). */
  lockedEventSource?: TriggerEventSource;
  /** allowedActionTypes restricts the action-type picker; defaults to all registered action types. */
  allowedActionTypes?: ActionTypes[];
}

export const AutomationForm = ({
  projectId,
  onSuccess,
  onCancel,
  automation,
  isEditing = false,
  prefill,
  lockedEventSource,
  allowedActionTypes,
}: AutomationFormProps) => {
  const router = useRouter();
  const hasAccess = useHasProjectAccess({
    projectId,
    scope: "automations:CUD",
  });
  const availableActionTypes =
    allowedActionTypes ?? ActionHandlerRegistry.getAllActionTypes();

  const utils = api.useUtils();

  // Set up mutations
  const createAutomationMutation = api.automations.createAutomation.useMutation(
    {
      onSuccess: async () => {
        // Invalidate automations queries
        await utils.automations.invalidate();
      },
    },
  );
  const updateAutomationMutation = api.automations.updateAutomation.useMutation(
    {
      onSuccess: async () => {
        // Invalidate automations queries
        await utils.automations.invalidate();
      },
    },
  );

  // Prefill is empty when editing an existing automation; otherwise the caller-decoded payload is used directly.
  const parsedPrefill: CreateAutomationPrefill = automation
    ? {}
    : (prefill ?? {});

  // Get the action type for the form when editing
  const getActionType = (): ActionTypes =>
    (automation?.action.type as ActionTypes | undefined) ??
    parsedPrefill.actionType ??
    "WEBHOOK";

  // Get default values based on action type
  const getDefaultValues = (): FormValues => {
    const actionType = getActionType();

    const resolvedEventSource: TriggerEventSource =
      automation?.trigger.eventSource ??
      lockedEventSource ??
      parsedPrefill.eventSource ??
      TriggerEventSource.Prompt;

    const resolvedEventAction: string[] =
      automation?.trigger.eventActions ??
      (resolvedEventSource === TriggerEventSource.Prompt ||
      resolvedEventSource === TriggerEventSource.Skill
        ? versionEventActionDefaults
        : resolvedEventSource === TriggerEventSource.ProjectNotification
          ? // New channels start with every event enabled; the per-event
            // toggles in the settings section manage them afterwards.
            [...ProjectNotificationEventTypeSchema.options]
          : []);

    const resolvedFilter: FilterState =
      automation?.trigger.filter ?? parsedPrefill.filter ?? [];

    const baseValues = {
      // Project-notification names are auto-generated at submit; seed a
      // non-empty placeholder so the hidden field passes validation.
      name:
        isEditing && automation
          ? automation.name
          : resolvedEventSource === TriggerEventSource.ProjectNotification
            ? "Project notification"
            : "",
      eventSource: resolvedEventSource,
      eventAction: resolvedEventAction,
      status: (isEditing && automation
        ? automation.trigger.status
        : "ACTIVE") as "ACTIVE" | "INACTIVE",
      filter: resolvedFilter,
    };

    if (actionType === "WEBHOOK") {
      // Use action handler to get default values with proper typing
      const handler = ActionHandlerRegistry.getHandler("WEBHOOK");
      const webhookDefaults = handler.getDefaultValues(automation);
      return {
        ...baseValues,
        actionType: "WEBHOOK" as const,
        webhook: {
          url: webhookDefaults.webhook.url || "",
          headers: webhookDefaults.webhook.headers || [],
          originalUrl: webhookDefaults.webhook.originalUrl,
        },
      };
    } else if (actionType === "SLACK") {
      // Use action handler to get default values with proper typing
      const handler = ActionHandlerRegistry.getHandler("SLACK");
      const slackDefaults = handler.getDefaultValues(automation);
      return {
        ...baseValues,
        actionType: "SLACK" as const,
        slack: {
          channelId: slackDefaults.slack.channelId || "",
          channelName: slackDefaults.slack.channelName || "",
          messageTemplate: slackDefaults.slack.messageTemplate || "",
        },
      };
    } else if (actionType === "GITHUB_DISPATCH") {
      // Use action handler to get default values with proper typing
      const handler = ActionHandlerRegistry.getHandler("GITHUB_DISPATCH");
      const githubDefaults = handler.getDefaultValues(automation);
      return {
        ...baseValues,
        actionType: "GITHUB_DISPATCH" as const,
        githubDispatch: {
          url: githubDefaults.githubDispatch.url || "",
          eventType: githubDefaults.githubDispatch.eventType || "",
          githubToken: githubDefaults.githubDispatch.githubToken || "",
          displayGitHubToken:
            githubDefaults.githubDispatch.displayGitHubToken || undefined,
          originalUrl: githubDefaults.githubDispatch.originalUrl,
        },
      };
    } else if (actionType === "PAGERDUTY") {
      const handler = ActionHandlerRegistry.getHandler("PAGERDUTY");
      const pagerDutyDefaults = handler.getDefaultValues(automation);
      return {
        ...baseValues,
        actionType: "PAGERDUTY" as const,
        pagerDuty: pagerDutyDefaults.pagerDuty,
      };
    }
    throw new Error("Invalid action type");
  };

  // Initialize form with default values or values from existing automation
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: getDefaultValues(),
  });

  // Handle form submission
  const onSubmit = async (data: FormValues) => {
    if (!hasAccess) {
      showErrorToast("권한이 없습니다", "자동 실행을 고칠 권한이 없습니다.", {
        operation: isEditing ? "automation.update" : "automation.create",
        errorOrigin: "frontend",
        errorCategory: "permission",
      });
      return;
    }

    // Use action handler to validate and build config
    const handler = ActionHandlerRegistry.getHandler(data.actionType);
    const validation = handler.validateFormData(data);

    if (!validation.isValid) {
      showErrorToast(
        "입력한 내용을 확인하세요",
        validation.errors?.join(", ") || "꼭 필요한 칸을 모두 채우세요",
        {
          operation: isEditing ? "automation.update" : "automation.create",
          errorOrigin: "frontend",
          errorCategory: "user_input",
        },
      );
      return;
    }

    const actionConfig = handler.buildActionConfig(
      data,
      data.eventSource as TriggerEventSource,
    );

    // Project-notification names are auto-generated from the destination (the
    // name field is hidden for this source; regenerated on every save so the
    // name follows destination edits).
    const resolvedName =
      data.eventSource === TriggerEventSource.ProjectNotification
        ? projectNotificationName(data)
        : data.name;

    if (isEditing && automation) {
      // Update existing automation
      await updateAutomationMutation.mutateAsync({
        projectId,
        automationId: automation.id,
        name: resolvedName,
        eventSource: data.eventSource,
        eventAction: data.eventAction,
        filter: data.filter && data.filter.length > 0 ? data.filter : null,
        status: data.status as JobConfigState,
        actionType: data.actionType,
        actionConfig: actionConfig,
      });

      showSuccessToast({
        operation: "automation.update",
        title: "자동 실행을 고쳤습니다",
        description: `자동 실행 "${resolvedName}"을(를) 고쳤습니다.`,
      });

      onSuccess?.(automation.id);
    } else {
      // Create new automation
      const result = await createAutomationMutation.mutateAsync({
        projectId,
        name: resolvedName,
        eventSource: data.eventSource,
        eventAction: data.eventAction,
        filter: data.filter && data.filter.length > 0 ? data.filter : null,
        status: data.status as JobConfigState,
        actionType: data.actionType,
        actionConfig: actionConfig,
      });

      showSuccessToast({
        operation: "automation.create",
        title: "자동 실행을 만들었습니다",
        description: `자동 실행 "${resolvedName}"을(를) 만들었습니다.`,
      });

      onSuccess?.(
        result.automation.id,
        result.webhookSecret,
        data.actionType as "WEBHOOK" | "GITHUB_DISPATCH",
      );
    }
  };

  // Update button text based on if we're editing an existing automation
  const submitButtonText =
    isEditing && automation ? "자동 실행 고치기" : "자동 실행 저장";

  // Update required fields based on action type
  const handleActionTypeChange = (value: ActionTypes) => {
    form.setValue("actionType", value);

    if (value === "WEBHOOK") {
      const handler = ActionHandlerRegistry.getHandler("WEBHOOK");
      const defaultValues = handler.getDefaultValues();
      form.setValue("webhook", defaultValues.webhook);
    } else if (value === "SLACK") {
      const handler = ActionHandlerRegistry.getHandler("SLACK");
      const defaultValues = handler.getDefaultValues();
      form.setValue("slack", defaultValues.slack);
    } else if (value === "GITHUB_DISPATCH") {
      const handler = ActionHandlerRegistry.getHandler("GITHUB_DISPATCH");
      const defaultValues = handler.getDefaultValues();
      form.setValue("githubDispatch", defaultValues.githubDispatch);
    } else if (value === "PAGERDUTY") {
      const handler = ActionHandlerRegistry.getHandler("PAGERDUTY");
      const defaultValues = handler.getDefaultValues();
      form.setValue("pagerDuty", defaultValues.pagerDuty);
    }
  };

  // Handle cancel button click
  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      router.push(`/project/${projectId}/settings/automations`);
    }
  };

  // Get current action handler for rendering
  const getCurrentActionHandler = () => {
    try {
      const actionType = form.watch("actionType");
      return ActionHandlerRegistry.getHandler(actionType);
    } catch (error) {
      console.error("Failed to get action handler:", error);
      return null;
    }
  };

  const currentActionHandler = getCurrentActionHandler();

  /** watchedEventSource drives the conditional trigger UI (prompt → filter builder, monitor → tag picker). */
  const watchedEventSource = form.watch("eventSource") as TriggerEventSource;

  // Project-notification channels are deliberately minimal: match-all trigger
  // (no trigger card), auto-generated name, no status toggle.
  const isProjectNotification =
    watchedEventSource === TriggerEventSource.ProjectNotification;

  // A monitor-sourced trigger has nothing to configure, so with the source
  // locked (e.g. created from the monitor form) the card is pure noise.
  const hideTriggerCard =
    isProjectNotification ||
    (Boolean(lockedEventSource) &&
      watchedEventSource === TriggerEventSource.Monitor);

  /** handleEventSourceChange resets eventAction + filter to defaults appropriate for the picked source. */
  const handleEventSourceChange = (value: TriggerEventSource) => {
    form.setValue("eventSource", value);
    if (value === TriggerEventSource.Monitor) {
      form.setValue("eventAction", []);
    } else {
      form.setValue("eventAction", versionEventActionDefaults);
    }
    form.setValue("filter", []);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pb-6">
        {isEditing && !isProjectNotification && (
          <div className="mb-6 flex items-center gap-4">
            <div className="flex-1">
              <FormField
                control={form.control}
                name="name"
                rules={{ required: "이름을 적으세요" }}
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="자동 실행 이름"
                        {...field}
                        autoFocus={!automation}
                        disabled={!hasAccess || !isEditing}
                        className="border-border rounded-none border-0 border-b bg-transparent px-0 text-2xl font-bold focus-visible:ring-0 focus-visible:ring-offset-0"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center gap-2">
                  <FormLabel className="text-sm font-bold">켜기</FormLabel>
                  <FormControl>
                    <Switch
                      checked={field.value === "ACTIVE"}
                      onCheckedChange={(checked) =>
                        field.onChange(checked ? "ACTIVE" : "INACTIVE")
                      }
                      disabled={!hasAccess || !isEditing}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {!hideTriggerCard && (
          <Card>
            <CardHeader>
              <CardTitle>시작 조건</CardTitle>
              <CardDescription>
                이 자동 실행이 언제 돌지 정합니다.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!lockedEventSource && (
                <EventSourceField
                  control={form.control}
                  onSourceChange={handleEventSourceChange}
                  disabled={!hasAccess || !isEditing}
                />
              )}
              {watchedEventSource === TriggerEventSource.Monitor ? (
                <MonitorTriggerFields projectId={projectId} />
              ) : (
                <VersionTriggerFields
                  key={watchedEventSource}
                  projectId={projectId}
                  eventSource={watchedEventSource}
                  control={form.control}
                  disabled={!hasAccess || !isEditing}
                />
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>동작</CardTitle>
            <CardDescription>
              시작 조건에 맞을 때 무엇을 할지 정합니다.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="actionType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>동작 종류</FormLabel>
                  <Select
                    onValueChange={handleActionTypeChange}
                    value={field.value}
                    disabled={!hasAccess || !isEditing}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="동작 종류 고르기" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableActionTypes.map((actionType) => (
                        <SelectItem key={actionType} value={actionType}>
                          {actionTypeLabel[actionType]}
                        </SelectItem>
                      ))}
                      <SelectItem disabled={true} value="planned">
                        더 나올 예정입니다…
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    시작 조건에 맞을 때 할 동작의 종류입니다.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator className="my-4" />

            {currentActionHandler &&
              currentActionHandler.renderForm({
                form,
                disabled: !hasAccess || !isEditing,
                projectId,
                action: automation?.action,
              })}
          </CardContent>
        </Card>

        {isEditing && (
          <div className="flex justify-between gap-3">
            {/* Project-notification channels are deleted from the channel list; the in-form delete redirects to the automations page. */}
            {isEditing &&
              !isProjectNotification &&
              automation?.trigger.id &&
              automation?.action.id && (
                <div>
                  <DeleteAutomationDialogController
                    projectId={projectId}
                    automationId={automation.id}
                    onSuccess={() => {
                      router.push(`/project/${projectId}/settings/automations`);
                    }}
                  >
                    {({ disabled, openDialog }) => (
                      <Button
                        type="button"
                        variant="outline"
                        className="border-light-red flex items-center"
                        disabled={disabled !== undefined}
                        onClick={openDialog}
                      >
                        <span className="text-dark-red">지우기</span>
                      </Button>
                    )}
                  </DeleteAutomationDialogController>
                </div>
              )}
            <div className="grow"></div>
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={handleCancel}>
                취소
              </Button>
              <Button
                type="submit"
                disabled={!hasAccess || form.formState.isSubmitting}
              >
                {submitButtonText}
              </Button>
            </div>
          </div>
        )}
      </form>
    </Form>
  );
};
