/* eslint-disable no-nested-ternary, @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
/* eslint-disable @repo/no-null-render */
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import React, { useState } from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Lock, LockOpen, Plus, X } from "@langfuse/icons";
import { DropdownIndicator } from "@/src/components/design-system/DropdownIndicator/DropdownIndicator";
import { Button } from "@/src/components/ui/button";
import {
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { Input } from "@/src/components/ui/input";
import { Switch } from "@/src/components/design-system/Switch/Switch";
import { api } from "@/src/utils/api";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { CodeMirrorEditor } from "@/src/components/editor/CodeMirrorEditor";
import { CodeSection } from "@/src/components/design-system/CodeSection/CodeSection";
import { type Prisma, WebhookProtectedHeaders } from "@langfuse/shared";
import { Skeleton } from "@/src/components/ui/skeleton";
import { getFormattedPayload } from "@/src/features/experiments/utils/format";
import { Spinner } from "@/src/components/design-system/Spinner/Spinner";

const RemoteExperimentSetupSchema = z.object({
  url: z.url(),
  defaultPayload: z.string(),
  enabled: z.boolean(),
  signingEnabled: z.boolean(),
  headers: z.array(
    z.object({
      name: z.string(),
      value: z.string(),
      isSecret: z.boolean(),
      displayValue: z.string().optional(),
    }),
  ),
});

type RemoteExperimentSetupForm = z.infer<typeof RemoteExperimentSetupSchema>;

export const RemoteExperimentUpsertForm = ({
  projectId,
  datasetId,
  existingRemoteExperiment,
  setShowRemoteExperimentUpsertForm,
  onBack,
}: {
  projectId: string;
  datasetId: string;
  existingRemoteExperiment?: {
    url: string;
    payload: Prisma.JsonValue;
    enabled?: boolean;
    displaySecretKey?: string | null;
    displayHeaders?: Record<string, { secret: boolean; value: string }>;
  } | null;
  setShowRemoteExperimentUpsertForm: (show: boolean) => void;
  onBack?: () => void;
}) => {
  const hasDatasetAccess = useHasProjectAccess({
    projectId,
    scope: "datasets:CUD",
  });

  const dataset = api.datasets.byId.useQuery({
    projectId,
    datasetId,
  });
  const utils = api.useUtils();

  // Set when the mutation generated a new signing secret; shown exactly once.
  const [oneTimeSecret, setOneTimeSecret] = useState<string | null>(null);

  const form = useForm<RemoteExperimentSetupForm>({
    resolver: zodResolver(RemoteExperimentSetupSchema),
    defaultValues: {
      url: existingRemoteExperiment?.url || "",
      defaultPayload: getFormattedPayload(existingRemoteExperiment?.payload),
      enabled: existingRemoteExperiment?.enabled ?? true,
      signingEnabled: Boolean(existingRemoteExperiment?.displaySecretKey),
      headers: Object.entries(
        existingRemoteExperiment?.displayHeaders ?? {},
      ).map(([name, header]) => ({
        name,
        value: "",
        isSecret: header.secret,
        displayValue: header.value,
      })),
    },
  });

  const {
    fields: headerFields,
    append: appendHeader,
    remove: removeHeader,
  } = useFieldArray({
    control: form.control,
    name: "headers",
  });

  const upsertRemoteExperimentMutation =
    api.datasets.upsertRemoteExperiment.useMutation({
      onSuccess: (data) => {
        showSuccessToast({
          operation: "remote_experiment.configure",
          title: "설정했습니다",
          description: "바뀐 내용을 저장했습니다.",
        });
        utils.datasets.getRemoteExperiment.invalidate({
          projectId,
          datasetId,
        });
        if (data.unencryptedSecretKey) {
          setOneTimeSecret(data.unencryptedSecretKey);
        } else {
          setShowRemoteExperimentUpsertForm(false);
        }
      },
      onError: (error) => {
        showErrorToast(
          error.message || "설정하지 못했습니다",
          "URL과 설정을 확인하고 다시 시도하세요.",
          classifyTrpcToastError(error, "remote_experiment.update"),
        );
      },
    });

  const deleteRemoteExperimentMutation =
    api.datasets.deleteRemoteExperiment.useMutation({
      onSuccess: () => {
        showSuccessToast({
          operation: "remote_experiment.delete",
          title: "지웠습니다",
          description:
            "이 데이터셋에서 원격 평가 실행의 시작 설정을 지웠습니다.",
        });
        setShowRemoteExperimentUpsertForm(false);
        utils.datasets.getRemoteExperiment.invalidate({
          projectId,
          datasetId,
        });
      },
      onError: (error) => {
        showErrorToast(
          error.message || "원격 평가 실행의 시작 설정을 지우지 못했습니다",
          "다시 시도하세요.",
          classifyTrpcToastError(error, "remote_experiment.delete"),
        );
      },
    });

  const onSubmit = (data: RemoteExperimentSetupForm) => {
    if (data.defaultPayload.trim()) {
      try {
        JSON.parse(data.defaultPayload);
      } catch {
        form.setError("defaultPayload", {
          message: "JSON 형식이 올바르지 않습니다",
        });
        return;
      }
    }

    const requestHeaders: Record<string, { secret: boolean; value: string }> =
      {};
    for (const [index, header] of data.headers.entries()) {
      const name = header.name.trim();
      if (!name) continue;
      if (WebhookProtectedHeaders.includes(name.toLowerCase())) {
        form.setError(`headers.${index}.name`, {
          message: `"${name}"은(는) Langfuse가 정하는 값이라 바꿀 수 없습니다`,
        });
        return;
      }
      requestHeaders[name] = {
        secret: header.isSecret,
        value: header.value,
      };
    }

    upsertRemoteExperimentMutation.mutate({
      projectId,
      datasetId,
      url: data.url,
      defaultPayload: data.defaultPayload,
      enabled: data.enabled,
      signingEnabled: data.signingEnabled,
      requestHeaders,
    });
  };

  const handleDelete = () => {
    if (confirm("원격 평가 실행의 시작 설정을 지울까요?")) {
      deleteRemoteExperimentMutation.mutate({
        projectId,
        datasetId,
      });
    }
  };

  if (!hasDatasetAccess) {
    return null;
  }

  if (dataset.isPending) {
    return <Skeleton className="h-48 w-full" />;
  }

  if (oneTimeSecret) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>서명용 비밀 값을 저장하세요</DialogTitle>
          <DialogDescription>
            Langfuse는 원격 평가 요청마다 이 비밀 값으로 서명해{" "}
            <code>x-langfuse-signature</code> 헤더에 넣습니다. 요청이
            Langfuse에서 온 것인지 확인할 수 있게 이 값을 내 서비스에
            저장하세요. 이 값은 한 번만 볼 수 있습니다.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <CodeSection variant="outline" content={oneTimeSecret} />
        </DialogBody>
        <DialogFooter>
          <Button
            type="button"
            onClick={() => setShowRemoteExperimentUpsertForm(false)}
          >
            {"비밀 값을 저장했습니다"}
          </Button>
        </DialogFooter>
      </>
    );
  }

  return (
    <>
      <DialogHeader>
        <Button
          variant="ghost"
          onClick={() => {
            if (onBack) {
              onBack();
            } else {
              setShowRemoteExperimentUpsertForm(false);
            }
          }}
          className="inline-block self-start"
        >
          ← 뒤로
        </Button>
        <DialogTitle>
          {existingRemoteExperiment
            ? "원격 평가의 시작 설정 고치기"
            : "화면에서 원격 평가의 시작 설정 만들기"}
        </DialogTitle>
        <DialogDescription>
          팀이 직접 만든 평가를 실행할 데이터셋:{" "}
          <strong>
            {dataset.isSuccess ? (
              <>&quot;{dataset.data?.name}&quot;</>
            ) : (
              <Spinner size="sm" display="inline" />
            )}
          </strong>
          . 화면에서 원격 평가를 시작할 Webhook URL을 설정하세요. 데이터셋
          정보(이름, ID)와 설정을 내 서비스로 보내면, 서비스가 데이터셋으로
          평가를 실행하고 결과를 Langfuse에 올립니다.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <DialogBody>
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL</FormLabel>
                  <FormDescription>
                    원격 평가를 시작할 때 부를 URL입니다.
                  </FormDescription>
                  <FormControl>
                    <Input
                      placeholder="https://your-service.com/webhook"
                      {...field}
                    />
                  </FormControl>
                  {field.value.startsWith("http://") && (
                    <p className="text-dark-yellow text-sm">
                      이 주소는 암호화하지 않는 HTTP입니다. 보내는 내용과
                      헤더(비밀 헤더 포함)가 암호화되지 않습니다. 실제
                      서비스에서는 HTTPS를 쓰세요.
                    </p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="defaultPayload"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>기본 설정</FormLabel>
                  <FormDescription>
                    원격 평가 실행 URL에 보낼 기본 설정을 정하세요. 새로
                    실행하기 전에 바꿀 수 있습니다. 자세한 내용은 문서를 보세요.
                  </FormDescription>
                  <CodeMirrorEditor
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    editable
                    mode="json"
                    minHeight={200}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="signingEnabled"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <FormLabel>요청에 서명하기</FormLabel>
                    <FormDescription>
                      {field.value
                        ? existingRemoteExperiment?.displaySecretKey
                          ? "요청에 x-langfuse-signature 헤더를 넣어, Langfuse에서 온 것인지 내 서비스가 확인할 수 있습니다."
                          : "저장하면 서명용 비밀 값을 만들어 한 번만 보여 줍니다."
                        : "요청에 x-langfuse-signature 헤더를 넣지 않습니다."}
                    </FormDescription>
                    {field.value &&
                      existingRemoteExperiment?.displaySecretKey && (
                        <div className="pt-2">
                          <CodeSection
                            variant="outline"
                            isCollapsible
                            defaultCollapsed
                            content={existingRemoteExperiment.displaySecretKey}
                          />
                          <div className="text-muted-foreground mt-1 text-xs">
                            비밀 값은 암호화해 저장하며, 만들 때만 볼 수
                            있습니다
                          </div>
                        </div>
                      )}
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <AccordionPrimitive.Root type="single" collapsible>
              <AccordionPrimitive.Item value="advanced">
                <AccordionPrimitive.Header className="flex">
                  <AccordionPrimitive.Trigger className="flex flex-1 items-center justify-start gap-2 py-2 text-sm font-bold transition-all hover:underline [&>svg]:order-first [&>svg]:-rotate-90 [&[data-state=open]>svg]:rotate-0">
                    <DropdownIndicator nudge />
                    고급 설정
                  </AccordionPrimitive.Trigger>
                </AccordionPrimitive.Header>
                <AccordionPrimitive.Content className="data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden text-sm transition-all">
                  <div className="space-y-6 px-1 pt-2 pb-4">
                    <div>
                      <FormLabel>직접 정한 헤더</FormLabel>
                      <FormDescription className="mb-2">
                        요청에 넣을 헤더입니다(적지 않아도 됨). 예를 들어 내
                        서비스의 인증에 씁니다. 비밀 헤더의 값은 암호화해
                        저장하고 가려서 보입니다.
                      </FormDescription>

                      {headerFields.map((field, index) => {
                        const isSecret = form.watch(
                          `headers.${index}.isSecret`,
                        );
                        const displayValue = form.watch(
                          `headers.${index}.displayValue`,
                        );

                        return (
                          <div
                            key={field.id}
                            className="mb-2 grid grid-cols-[1fr_1fr_auto_auto] gap-2"
                          >
                            <FormField
                              control={form.control}
                              name={`headers.${index}.name`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input placeholder="헤더 이름" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`headers.${index}.value`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input
                                      placeholder={displayValue || "값"}
                                      {...field}
                                      type={isSecret ? "password" : "text"}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                form.setValue(
                                  `headers.${index}.isSecret`,
                                  !isSecret,
                                )
                              }
                              title={
                                isSecret
                                  ? "헤더를 공개로 바꾸기"
                                  : "헤더를 비밀로 바꾸기"
                              }
                            >
                              {isSecret ? (
                                <Lock
                                  size="base"
                                  __rawClassName="text-orange-500"
                                />
                              ) : (
                                <LockOpen size="base" color="muted" />
                              )}
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeHeader(index)}
                            >
                              <X size="base" color="default" />
                            </Button>
                          </div>
                        );
                      })}

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          appendHeader({
                            name: "",
                            value: "",
                            isSecret: false,
                            displayValue: "",
                          })
                        }
                        className="mt-2"
                      >
                        <Plus
                          size="base"
                          color="default"
                          __rawClassName="mr-1"
                        />
                        헤더 추가
                      </Button>
                    </div>

                    <FormField
                      control={form.control}
                      name="enabled"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                          <div className="space-y-0.5">
                            <FormLabel>켜짐</FormLabel>
                            <FormDescription>
                              {field.value
                                ? "시작 설정이 켜져 있습니다. 언제든 꺼서 멈출 수 있고, 설정은 그대로 남습니다."
                                : "시작 설정이 멈춰 있습니다. 원격 평가를 실행하려면 켜세요."}
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </AccordionPrimitive.Content>
              </AccordionPrimitive.Item>
            </AccordionPrimitive.Root>
          </DialogBody>

          <DialogFooter>
            <div className="flex w-full justify-between">
              {existingRemoteExperiment && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleteRemoteExperimentMutation.isPending}
                >
                  {deleteRemoteExperimentMutation.isPending && (
                    <div className="mr-2">
                      <Spinner size="sm" />
                    </div>
                  )}
                  지우기
                </Button>
              )}
              <Button
                type="submit"
                className="ml-auto"
                disabled={upsertRemoteExperimentMutation.isPending}
              >
                {upsertRemoteExperimentMutation.isPending ? (
                  <div className="mr-2">
                    <Spinner size="sm" />
                  </div>
                ) : null}
                {existingRemoteExperiment ? "고치기" : "설정하기"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </Form>
    </>
  );
};
