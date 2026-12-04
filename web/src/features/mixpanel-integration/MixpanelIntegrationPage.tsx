/* eslint-disable @typescript-eslint/no-deprecated, @typescript-eslint/no-use-before-define -- Legacy UI usage retained during migration to design-system components. */
import { MixpanelLogo } from "@/src/components/MixpanelLogo";
import Header from "@/src/components/layouts/header";
import ContainerPage from "@/src/components/layouts/ContainerPage";
import { StatusBadge } from "@/src/components/ui/StatusBadge/StatusBadge";
import { Button } from "@/src/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { PasswordInput } from "@/src/components/design-system/PasswordInput/PasswordInput";
import { SelectInput } from "@/src/components/design-system/SelectInput/SelectInput";
import { Switch } from "@/src/components/design-system/Switch/Switch";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/src/components/ui/tooltip";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import {
  mixpanelIntegrationFormSchema,
  MIXPANEL_REGIONS,
  type MixpanelRegion,
} from "@/src/features/mixpanel-integration/types";
import {
  LEGACY_ANALYTICS_EXPORTER_CUTOFF,
  validateExportSource,
  type V4WriteMode,
  type ExportSourceContext,
} from "@langfuse/shared";
import { Alert } from "@/src/components/design-system/Alert/Alert";

// Shared export-source UI adapters; policy in export-source-policy.ts.
import {
  buildExportSourceContext,
  getExportSourceFieldState,
  getExportSourceUnavailableMessage,
  isExportSourceSelectable,
} from "@/src/features/analytics-integrations/exportSource";
import { IntegrationSettingsSkeleton } from "@/src/features/analytics-integrations/components/IntegrationSettingsSkeleton";
import { useLangfuseCloudRegion } from "@/src/features/organizations/hooks";
import { useQueryProject } from "@/src/features/projects/hooks";
import { useMixpanelIntegration } from "@/src/features/mixpanel-integration/useMixpanelIntegration";
import { api } from "@/src/utils/api";
import { type RouterOutput } from "@/src/utils/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "@/src/components/ui/card";
import Link from "next/link";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { type z } from "zod";
import { Info, ExternalLink } from "@langfuse/icons";

export default function MixpanelIntegrationPage() {
  const router = useRouter();
  const projectId = router.query.projectId as string;

  const { hasAccess, query: state, status } = useMixpanelIntegration(projectId);

  const { project } = useQueryProject();

  return (
    <ContainerPage
      headerProps={{
        title: "Mixpanel 연동",
        breadcrumb: [{ name: "설정", href: `/project/${projectId}/settings` }],
        actionButtonsLeft: status && <StatusBadge type={status} />,
        actionButtonsRight: (
          <Button asChild variant="secondary">
            <Link href="https://langfuse.com/integrations/analytics/mixpanel">
              연동 문서 ↗
            </Link>
          </Button>
        ),
      }}
    >
      <p className="text-primary mb-4 text-sm">
        Langfuse의 Trace, generation, 점수를{" "}
        <Link href="https://mixpanel.com" className="underline">
          Mixpanel
        </Link>
        로 보내 더 자세히 분석합니다. 켜면 프로젝트의 지난 데이터를 모두 보내고,
        그다음부터는 새 데이터를 한 시간마다 자동으로 보냅니다.
      </p>
      {!hasAccess && (
        <p className="text-sm">
          지금 역할로는 이 설정을 볼 수 없습니다. 프로젝트 관리자나 소유자에게
          문의하세요.
        </p>
      )}
      {hasAccess && (
        <>
          <Header title="설정" />
          <Card className="p-3">
            <MixpanelLogo className="text-foreground mb-4 w-20" />
            {!state.data || !project ? (
              <IntegrationSettingsSkeleton />
            ) : (
              <MixpanelIntegrationSettingsForm
                // Draft lifetime = entity identity, so background refetches
                // cannot reset a draft in progress.
                key={`${projectId}:${state.data.config ? "configured" : "new"}`}
                state={state.data.config ?? undefined}
                projectId={projectId}
                writeMode={state.data.writeMode}
                projectCreatedAt={project.createdAt}
              />
            )}
          </Card>
        </>
      )}
      {state.data?.config?.enabled && (
        <>
          <Header title="상태" className="mt-8" />
          <p className="text-primary text-sm">
            여기까지 보냈습니다:{" "}
            {state.data?.config?.lastSyncAt
              ? new Date(state.data.config.lastSyncAt).toLocaleString()
              : "아직 없음(대기 중)"}
          </p>
        </>
      )}
    </ContainerPage>
  );
}

const MixpanelIntegrationSettingsForm = ({
  state,
  projectId,
  writeMode,
  projectCreatedAt,
}: {
  state?: NonNullable<RouterOutput["mixpanelIntegration"]["get"]["config"]>;
  projectId: string;
  writeMode: V4WriteMode;
  // Raw ISO string, not a Date: a Date built in the parent's JSX would be a new
  // reference on every render and would defeat the memo below.
  projectCreatedAt: string;
}) => {
  const capture = usePostHogClientCapture();
  const { isLangfuseCloud } = useLangfuseCloudRegion();
  const integrationCreatedAt = state?.createdAt;
  const exportSourceCtx: ExportSourceContext = useMemo(
    () =>
      buildExportSourceContext({
        writeMode,
        isCloud: isLangfuseCloud,
        projectCreatedAt: new Date(projectCreatedAt),
        integrationCreatedAt: integrationCreatedAt
          ? new Date(integrationCreatedAt)
          : null,
        exporterCutoff: LEGACY_ANALYTICS_EXPORTER_CUTOFF,
      }),
    [writeMode, isLangfuseCloud, projectCreatedAt, integrationCreatedAt],
  );
  const {
    options: exportSourceOptions,
    showField: showExportSourceField,
    defaultValue: defaultExportSource,
  } = getExportSourceFieldState(state?.exportSource, exportSourceCtx);

  // Blocked-save validation instead of silent rewrite.
  const formSchema = useMemo(
    () =>
      mixpanelIntegrationFormSchema.superRefine((data, ctx) => {
        // The credential is write-only: blank keeps the saved token, so it is
        // only required when no integration exists yet.
        if (!state && !data.mixpanelProjectToken) {
          ctx.addIssue({
            code: "custom",
            path: ["mixpanelProjectToken"],
            message: "Mixpanel 프로젝트 Token을 적으세요",
          });
        }
        if (!isExportSourceSelectable(data.exportSource, exportSourceCtx)) {
          ctx.addIssue({
            code: "custom",
            path: ["exportSource"],
            message:
              "이 서버에서는 쓸 수 없는 내보낼 데이터입니다. 저장하려면 쓸 수 있는 것을 고르세요.",
          });
        }
      }),
    [exportSourceCtx, state],
  );

  const mixpanelForm = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mixpanelRegion:
        (state?.mixpanelRegion as MixpanelRegion) ??
        MIXPANEL_REGIONS[0].subdomain,
      mixpanelProjectToken: "",
      enabled: state?.enabled ?? false,
      exportSource: defaultExportSource,
    },
  });

  const watchedExportSource = mixpanelForm.watch("exportSource");
  const watchedValidation =
    watchedExportSource != null
      ? validateExportSource(watchedExportSource, exportSourceCtx)
      : ({ ok: true } as const);

  const utils = api.useUtils();
  const mut = api.mixpanelIntegration.update.useMutation({
    onSuccess: () => {
      utils.mixpanelIntegration.invalidate();
    },
  });
  const mutDelete = api.mixpanelIntegration.delete.useMutation({
    onSuccess: () => {
      utils.mixpanelIntegration.invalidate();
    },
  });

  async function onSubmit(
    values: z.infer<typeof mixpanelIntegrationFormSchema>,
  ) {
    capture("integrations:mixpanel_form_submitted");
    mut.mutate({
      projectId,
      ...values,
    });
  }

  return (
    <Form {...mixpanelForm}>
      <form
        className="space-y-3"
        onSubmit={mixpanelForm.handleSubmit(onSubmit)}
      >
        <FormField
          control={mixpanelForm.control}
          name="mixpanelRegion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mixpanel 리전</FormLabel>
              <FormControl>
                <SelectInput
                  onValueChange={field.onChange}
                  value={field.value}
                  placeholder="리전 고르기"
                  options={MIXPANEL_REGIONS.map((region) => ({
                    value: region.subdomain,
                    label: region.description,
                  }))}
                />
              </FormControl>
              <FormDescription>
                프로젝트가 있는 Mixpanel 리전을 고르세요
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={mixpanelForm.control}
          name="mixpanelProjectToken"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mixpanel 프로젝트 Token</FormLabel>
              <FormControl>
                <PasswordInput
                  {...field}
                  placeholder={state?.mixpanelProjectTokenDisplay}
                />
              </FormControl>
              <FormDescription>
                {state
                  ? "비워 두면 지금 Token을 그대로 씁니다."
                  : "프로젝트 Token은 Mixpanel의 프로젝트 설정에 있습니다"}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        {showExportSourceField && (
          <FormField
            control={mixpanelForm.control}
            name="exportSource"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-1.5 pt-2">
                  내보낼 데이터
                  <Tooltip>
                    <TooltipTrigger>
                      <Info size="base" color="muted" />
                    </TooltipTrigger>
                    <TooltipContent
                      side="bottom"
                      className="max-w-[350px] space-y-2 p-3"
                    >
                      {exportSourceOptions.map((option) => (
                        <div key={option.value} className="space-y-0.5">
                          <div className="font-bold">{option.label}</div>
                          <div className="text-muted-foreground text-xs">
                            {option.description}
                          </div>
                        </div>
                      ))}
                      <div className="border-t pt-2">
                        <a
                          href="https://langfuse.com/integrations/analytics/mixpanel#migrate-export-source"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-primary inline-flex items-center gap-1 text-xs hover:underline"
                        >
                          더 알아보기
                          <ExternalLink size="sm" />
                        </a>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </FormLabel>
                <FormControl>
                  <SelectInput
                    onValueChange={field.onChange}
                    value={field.value}
                    placeholder="내보낼 데이터 고르기"
                    options={exportSourceOptions.map((option) => {
                      if (option.unavailable) {
                        return {
                          value: option.value,
                          label: `${option.label}(이 서버에서 쓸 수 없음)`,
                          disabled: true as const,
                          disabledReason: "이 서버에서는 쓸 수 없습니다.",
                        };
                      }

                      return { value: option.value, label: option.label };
                    })}
                  />
                </FormControl>
                <FormDescription>
                  Mixpanel로 내보낼 데이터를 고르세요. 점수는 항상 함께
                  내보냅니다.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        {!watchedValidation.ok && (
          <Alert variant="destructive">
            <Alert.Title>
              저장된 내보낼 데이터를 더는 쓸 수 없습니다
            </Alert.Title>
            <Alert.Description>
              {getExportSourceUnavailableMessage(watchedValidation.reason)}
            </Alert.Description>
          </Alert>
        )}
        <FormField
          control={mixpanelForm.control}
          name="enabled"
          render={({ field }) => (
            <FormItem>
              <FormLabel>켜기</FormLabel>
              <FormControl>
                <div className="mt-1 ml-4">
                  <Switch
                    id="mixpanel-integration-enabled"
                    checked={field.value}
                    onCheckedChange={() => {
                      field.onChange(!field.value);
                    }}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
      <div className="mt-8 flex gap-2">
        <Button
          loading={mut.isPending}
          onClick={mixpanelForm.handleSubmit(onSubmit)}
        >
          저장
        </Button>
        <Button
          variant="ghost"
          loading={mutDelete.isPending}
          disabled={!state}
          onClick={() => {
            if (confirm("이 프로젝트의 Mixpanel 연동을 초기화할까요?"))
              mutDelete.mutate({ projectId });
          }}
        >
          초기화
        </Button>
      </div>
    </Form>
  );
};
