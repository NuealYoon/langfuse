/* eslint-disable no-nested-ternary */
import { Card } from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { api, reportTrpcErrorWithoutToast } from "@/src/utils/api";
import type * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/src/components/ui/form";
import Header from "@/src/components/layouts/header";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { LockIcon } from "@langfuse/icons";
import { useQueryProject } from "@/src/features/projects/hooks";
import { useSession } from "next-auth/react";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { projectRetentionSchema } from "@/src/features/auth/lib/projectRetentionSchema";
import { ActionButton } from "@/src/components/ActionButton";
import { useHasEntitlement } from "@/src/features/entitlements/hooks";

export default function ConfigureRetention() {
  const { update: updateSession } = useSession();
  const { project } = useQueryProject();
  const capture = usePostHogClientCapture();
  const hasAccess = useHasProjectAccess({
    projectId: project?.id,
    scope: "project:update",
  });
  const hasEntitlement = useHasEntitlement("data-retention");

  const form = useForm({
    resolver: zodResolver(projectRetentionSchema),
    defaultValues: {
      retention: project?.retentionDays ?? 0,
    },
  });
  const setRetention = api.projects.setRetention.useMutation({
    onSuccess: (_) => {
      updateSession();
    },
    onError: (error) => form.setError("retention", { message: error.message }),
  });

  function onSubmit(values: z.infer<typeof projectRetentionSchema>) {
    if (!hasAccess || !project) return;
    capture("project_settings:retention_form_submit");
    setRetention
      .mutateAsync({
        projectId: project.id,
        retention: values.retention || null, // Fallback to null for indefinite retention
      })
      .then(() => {
        form.reset();
      })
      .catch((error) => reportTrpcErrorWithoutToast(error, "projects"));
  }

  return (
    <div>
      <Header title="데이터 보관 기간" />
      <Card className="mb-4 p-3">
        <p className="text-primary mb-4 text-sm">
          정한 날짜 수보다 오래된 이벤트를 자동으로 지웁니다. 0이거나 3일
          이상이어야 하며, 0이면 계속 보관합니다. 지우는 일은 뒤에서 따로 돌기
          때문에 기간이 지나도 잠시 남아 있을 수 있습니다.
        </p>
        {Boolean(form.getValues().retention) &&
        form.getValues().retention !== project?.retentionDays ? (
          <p className="text-primary mb-4 text-sm">
            보관 기간을 &quot;
            {project?.retentionDays
              ? `${project.retentionDays}일`
              : "계속 보관"}
            &quot;에서 &quot;
            {Number(form.watch("retention")) === 0
              ? "계속 보관"
              : `${Number(form.watch("retention"))}일`}
            &quot;(으)로 바꿉니다.
          </p>
        ) : !Boolean(project?.retentionDays) ? (
          <p className="text-primary mb-4 text-sm">
            이 프로젝트는 데이터를 계속 보관합니다.
          </p>
        ) : (
          <p className="text-primary mb-4 text-sm">
            지금 보관 기간은 {project?.retentionDays ?? ""}일입니다.
          </p>
        )}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex-1"
            id="set-retention-project-form"
          >
            <FormField
              control={form.control}
              name="retention"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type="number"
                        step="1"
                        placeholder={project?.retentionDays?.toString() ?? ""}
                        {...field}
                        value={(field.value as number) ?? ""}
                        className="flex-1"
                        disabled={!hasAccess || !hasEntitlement}
                      />
                      {!hasAccess && (
                        <span title="권한이 없습니다">
                          <LockIcon
                            size="base"
                            __rawClassName="text-muted absolute top-1/2 right-3 -translate-y-1/2 transform"
                          />
                        </span>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="mt-4">
              <ActionButton
                variant="secondary"
                hasAccess={hasAccess}
                hasEntitlement={hasEntitlement}
                loading={setRetention.isPending}
                disabled={form.getValues().retention === null}
                type="submit"
              >
                저장
              </ActionButton>
            </div>
          </form>
        </Form>
      </Card>
    </div>
  );
}
