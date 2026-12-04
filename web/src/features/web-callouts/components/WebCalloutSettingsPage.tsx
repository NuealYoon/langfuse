/* eslint-disable @typescript-eslint/no-deprecated, @typescript-eslint/no-use-before-define -- Legacy UI usage retained during migration to design-system components. */
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "@langfuse/icons";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";

import { DialogController } from "@/src/components/design-system/DialogController/DialogController";
import { Alert } from "@/src/components/design-system/Alert/Alert";
import { Button } from "@/src/components/ui/button";
import {
  DialogBody,
  DialogContent,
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/src/components/ui/tooltip";
import { areDestinationUrlsEquivalent } from "@/src/features/automations/destinationUrl";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import {
  WEB_CALLOUT_BLOCKED_HEADER_NAMES,
  WEB_CALLOUT_HEADER_NAME_PATTERN,
} from "@/src/features/web-callouts/headerRules";
import { api, type RouterOutputs } from "@/src/utils/api";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";
import { ConnectedWebCalloutSettingsTable } from "./WebCalloutSettingsTable/ConnectedWebCalloutSettingsTable";

type WebCalloutEndpoint = RouterOutputs["webCallouts"]["all"][number];

const webCalloutFormSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().trim().min(1).max(100),
    url: z.url(),
    enabled: z.boolean(),
    toastMessage: z.string().trim().min(1).max(200),
    headers: z.array(
      z.object({
        name: z.string(),
        value: z.string(),
      }),
    ),
  })
  .superRefine((data, ctx) => {
    const seenHeaderNames = new Set<string>();

    data.headers.forEach((header, index) => {
      const name = header.name.trim();

      if (!name) {
        return;
      }

      const lowerName = name.toLowerCase();

      if (!WEB_CALLOUT_HEADER_NAME_PATTERN.test(name)) {
        ctx.addIssue({
          code: "custom",
          message: "올바른 헤더 이름이 아닙니다.",
          path: ["headers", index, "name"],
        });
      }

      if (WEB_CALLOUT_BLOCKED_HEADER_NAMES.has(lowerName)) {
        ctx.addIssue({
          code: "custom",
          message: "Langfuse가 정하는 헤더라서 바꿀 수 없습니다.",
          path: ["headers", index, "name"],
        });
      }

      if (seenHeaderNames.has(lowerName)) {
        ctx.addIssue({
          code: "custom",
          message: "헤더 이름은 서로 달라야 합니다.",
          path: ["headers", index, "name"],
        });
      }

      seenHeaderNames.add(lowerName);
    });
  });

type WebCalloutFormValues = z.infer<typeof webCalloutFormSchema>;

export function WebCalloutSettingsPage(props: { projectId: string }) {
  const [formKey, setFormKey] = useState(0);

  const hasAccess = useHasProjectAccess({
    projectId: props.projectId,
    scope: "integrations:CRUD",
  });

  if (!hasAccess) {
    return (
      <div>
        <Alert>
          <Alert.Title>볼 권한이 없습니다</Alert.Title>
          <Alert.Description>
            이 프로젝트의 연동을 관리할 권한이 없습니다.
          </Alert.Description>
        </Alert>
      </div>
    );
  }

  return (
    <div>
      <p className="text-primary mb-4 text-sm">
        프로젝트의 외부 호출을 설정합니다. 사용자가 Trace, Observation, Session
        자세히 보기 화면에서 엔드포인트로 POST 요청을 보낼 수 있습니다. 내
        서비스와 이어 작업을 시작하게 할 수 있습니다. 자세한 내용은{" "}
        <a
          href="https://langfuse.com/docs/observability/features/web-callouts"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          문서
        </a>
        를 보세요.
      </p>

      <DialogController<{ endpoint: WebCalloutEndpoint | null }>
        renderDialog={({ state, closeDialog }) => (
          <WebCalloutEndpointDialog
            key={formKey}
            projectId={props.projectId}
            endpoint={state.endpoint}
            closeDialog={closeDialog}
          />
        )}
      >
        {({ openDialog }) => (
          <ConnectedWebCalloutSettingsTable
            projectId={props.projectId}
            onCreate={() => {
              setFormKey((key) => key + 1);
              openDialog({ endpoint: null });
            }}
            onEdit={(endpoint) => {
              setFormKey((key) => key + 1);
              openDialog({ endpoint });
            }}
          />
        )}
      </DialogController>
    </div>
  );
}

function WebCalloutEndpointDialog(props: {
  projectId: string;
  endpoint: WebCalloutEndpoint | null;
  closeDialog: () => void;
}) {
  const utils = api.useUtils();
  const upsertMutation = api.webCallouts.upsert.useMutation({
    onSuccess: async () => {
      await utils.webCallouts.invalidate();
      showSuccessToast({
        operation: props.endpoint
          ? "web_callout_endpoint.update"
          : "web_callout_endpoint.create",
        title: props.endpoint
          ? "외부 호출 엔드포인트를 고쳤습니다"
          : "외부 호출 엔드포인트를 만들었습니다",
        description: "외부 호출 설정을 저장했습니다.",
      });
      props.closeDialog();
    },
    onError: (error) => {
      showErrorToast(
        "외부 호출 엔드포인트를 저장하지 못했습니다",
        error.message,
        classifyTrpcToastError(
          error,
          props.endpoint
            ? "web_callout_endpoint.update"
            : "web_callout_endpoint.create",
        ),
      );
    },
  });

  const form = useForm<WebCalloutFormValues>({
    resolver: zodResolver(webCalloutFormSchema),
    defaultValues: endpointToFormValues(props.endpoint),
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "headers",
  });

  const currentUrl = form.watch("url");
  const isUrlChanged =
    props.endpoint !== null &&
    !areDestinationUrlsEquivalent(currentUrl, props.endpoint.url);

  const onSubmit = (values: WebCalloutFormValues) => {
    upsertMutation.mutate({
      projectId: props.projectId,
      id: values.id,
      name: values.name,
      url: values.url,
      enabled: values.enabled,
      toastMessage: values.toastMessage,
      requestHeaders: formValuesToRequestHeaders(values),
    });
  };

  return (
    <DialogContent size="lg">
      <DialogHeader>
        <DialogTitle>
          {props.endpoint
            ? "외부 호출 엔드포인트 고치기"
            : "외부 호출 엔드포인트 추가"}
        </DialogTitle>
        <DialogDescription>
          사용자가 외부 호출을 누르면 Langfuse 서버가 JSON POST 요청을 보냅니다.{" "}
          <a
            href="https://langfuse.com/docs/observability/features/web-callouts"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2"
          >
            문서 보기
          </a>
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <DialogBody className="min-h-0">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>이름</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>엔드포인트 URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/langfuse/callout"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    HTTP나 HTTPS URL입니다. 포트를 직접 정할 수 있습니다.
                    Langfuse 서버가 이 엔드포인트를 부릅니다.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="enabled"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <FormLabel>켜기</FormLabel>
                    <FormDescription>
                      Trace, Observation, Session 자세히 보기 화면의 위쪽에 외부
                      호출을 보입니다.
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

            <FormField
              control={form.control}
              name="toastMessage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>알림 글</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormDescription>
                    외부 호출이 성공하면 보입니다.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <FormLabel>헤더</FormLabel>
              <FormDescription className="mb-2">
                POST 요청에 더 넣을 헤더입니다(선택). Content-Type은 자동으로
                정해집니다. 이미 있는 헤더의 값을 비워 두면 저장된 암호화 값을
                그대로 씁니다.
                {isUrlChanged
                  ? " 엔드포인트 URL을 바꿀 때는 모든 헤더 값을 다시 적으세요."
                  : ""}
              </FormDescription>
              <div className="space-y-2">
                {fields.map((field, index) => {
                  const currentHeaderName = form.watch(`headers.${index}.name`);
                  const valuePlaceholder = getHeaderValuePlaceholder({
                    isExistingHeader: hasExistingHeaderName(
                      props.endpoint,
                      currentHeaderName,
                    ),
                    isUrlChanged,
                  });

                  return (
                    <div
                      key={field.id}
                      className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-start gap-2"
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
                                placeholder={valuePlaceholder}
                                type="password"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => remove(index)}
                          >
                            <X size="base" color="default" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>헤더 빼기</TooltipContent>
                      </Tooltip>
                    </div>
                  );
                })}
              </div>
              <Button
                type="button"
                variant="outline"
                className="mt-2"
                onClick={() =>
                  append({
                    name: "",
                    value: "",
                  })
                }
              >
                <Plus size="base" color="default" __rawClassName="mr-1" />
                헤더 추가
              </Button>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={props.closeDialog}>
              취소
            </Button>
            <Button type="submit" loading={upsertMutation.isPending}>
              엔드포인트 저장
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}

const endpointToFormValues = (
  endpoint: WebCalloutEndpoint | null,
): WebCalloutFormValues => ({
  id: endpoint?.id,
  name: endpoint?.name ?? "Default",
  url: endpoint?.url ?? "",
  enabled: endpoint?.enabled ?? true,
  toastMessage: endpoint?.toastMessage ?? "Callout sent",
  headers: (endpoint?.requestHeaderKeys ?? []).map((name: string) => ({
    name,
    value: "",
  })),
});

const formValuesToRequestHeaders = (
  values: WebCalloutFormValues,
): Record<string, string> =>
  Object.fromEntries(
    values.headers
      .filter((header) => header.name.trim())
      .map((header) => [header.name.trim(), header.value.trim()]),
  );

const getHeaderValuePlaceholder = ({
  isExistingHeader,
  isUrlChanged,
}: {
  isExistingHeader: boolean;
  isUrlChanged: boolean;
}) => {
  if (!isExistingHeader) {
    return "헤더 값";
  }

  return isUrlChanged ? "헤더 값 다시 적기" : "***";
};

const hasExistingHeaderName = (
  endpoint: WebCalloutEndpoint | null,
  name: string,
) => {
  const normalizedName = name.trim().toLowerCase();
  if (!normalizedName) {
    return false;
  }

  return (
    endpoint?.requestHeaderKeys.some(
      (headerName: string) => headerName.toLowerCase() === normalizedName,
    ) ?? false
  );
};
