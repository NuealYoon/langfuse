/* eslint-disable @repo/no-abstracted-overlay-trigger, @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { Button } from "@/src/components/ui/button";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { api } from "@/src/utils/api";
import { useState } from "react";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";
import { Input } from "@/src/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { RadioGroup } from "@/src/components/design-system/RadioGroup/RadioGroup";
import { Checkbox } from "@/src/components/design-system/Checkbox/Checkbox";
import { useForm } from "react-hook-form";
import { z } from "zod/v4";
import { zodResolver } from "@hookform/resolvers/zod";
import useProjectIdFromURL from "@/src/hooks/useProjectIdFromURL";
import { Copy } from "@langfuse/icons";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { useEntitlementLimit } from "@/src/features/entitlements/hooks";

enum CopySettings {
  LATEST_ONLY = "latest_only",
  ALL_VERSIONS = "all_versions",
}

const formSchema = z.object({
  targetPath: z.string().min(1, "복제할 폴더 경로를 적으세요"),
  copySettings: z.enum(CopySettings),
  rewritePromptReferences: z.boolean(),
});

export function DuplicateFolderButton({ folderPath }: { folderPath: string }) {
  const projectId = useProjectIdFromURL();
  const utils = api.useUtils();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasAccess = useHasProjectAccess({ projectId, scope: "prompts:CUD" });
  const promptLimit = useEntitlementLimit("prompt-management-count-prompts");
  const capture = usePostHogClientCapture();

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      targetPath: `${folderPath}-copy`,
      copySettings: CopySettings.LATEST_ONLY,
      rewritePromptReferences: false,
    },
  });

  const mutDuplicateFolder = api.prompts.duplicateFolder.useMutation({
    onSuccess: () => {
      utils.prompts.invalidate();
      setError(null);
      setIsOpen(false);
      form.reset();
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const allPromptNames = api.prompts.allNames.useQuery(
    { projectId: projectId as string },
    {
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      enabled: hasAccess && isOpen,
    },
  );

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!projectId) return;
    capture("prompt_detail:duplicate_form_submit");
    setError(null);
    mutDuplicateFolder.mutate({
      projectId,
      sourcePath: folderPath,
      targetPath: values.targetPath,
      isSingleVersion: values.copySettings === CopySettings.LATEST_ONLY,
      rewritePromptReferences: values.rewritePromptReferences,
    });
  }

  return (
    <Dialog
      open={hasAccess && isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          form.reset();
          setError(null);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="xs"
          disabled={!hasAccess}
          title="Prompt까지 폴더 복제"
          onClick={() => capture("prompt_detail:duplicate_button_click")}
        >
          <Copy size="sm" color="default" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] min-h-0 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="break-all">
            폴더 &quot;
            <i className="font-normal">
              {folderPath.split("/").pop() ?? folderPath}
            </i>
            &quot; 복제
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex h-full flex-1 flex-col gap-4"
          >
            <DialogBody>
              <p className="text-muted-foreground text-sm">
                모든 Prompt를 새 폴더 경로로 복사합니다. 원본 폴더:{" "}
                <code className="bg-muted relative rounded px-[0.3rem] py-[0.2rem] font-mono text-sm font-bold break-all">
                  {folderPath}/
                </code>
              </p>
              <FormField
                control={form.control}
                name="targetPath"
                render={({ field }) => (
                  <FormItem className="flex flex-col gap-2">
                    <FormLabel>복제할 폴더 경로</FormLabel>
                    <FormControl>
                      <Input {...field} type="text" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="copySettings"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>버전 설정</FormLabel>
                    <FormControl>
                      <RadioGroup
                        value={field.value}
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormItem className="flex items-center space-y-0 space-x-3">
                          <FormControl>
                            <RadioGroup.Item value={CopySettings.LATEST_ONLY} />
                          </FormControl>
                          <FormLabel className="font-normal">
                            Prompt마다 최신 버전만 복사
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-y-0 space-x-3">
                          <FormControl>
                            <RadioGroup.Item
                              value={CopySettings.ALL_VERSIONS}
                            />
                          </FormControl>
                          <FormLabel className="font-normal">
                            모든 버전과 이름표 복사
                          </FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="rewritePromptReferences"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-y-0 space-x-3 rounded-md border p-3">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>이 폴더 안의 Prompt 참조 바꾸기</FormLabel>
                      <FormDescription>
                        참조된 Prompt도 함께 복사할 때,{" "}
                        <code className="bg-muted rounded px-1 py-0.5 font-mono text-xs">
                          {folderPath}/...
                        </code>{" "}
                        같은 참조가{" "}
                        <code className="bg-muted rounded px-1 py-0.5 font-mono text-xs">
                          {form.watch("targetPath") || `${folderPath}-copy`}/...
                        </code>
                        을(를) 가리키게 바꿉니다.
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
              {form.watch("copySettings") === CopySettings.LATEST_ONLY &&
                form.watch("rewritePromptReferences") && (
                  <p className="text-muted-foreground text-sm">
                    최신 버전만 복사하면, 바꾼 참조가 계속 이어지도록 폴더
                    안에서 참조하는 이름표를 복사한 Prompt에 붙일 수 있습니다.
                  </p>
                )}
              {error && (
                <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <p className="font-bold">오류:</p>
                  <p className="whitespace-pre-wrap">{error}</p>
                </div>
              )}
            </DialogBody>
            <DialogFooter>
              <Button
                type="submit"
                loading={mutDuplicateFolder.isPending}
                disabled={
                  !!(
                    promptLimit &&
                    allPromptNames.data &&
                    allPromptNames.data.length >= promptLimit
                  )
                }
                className="mt-auto w-full"
              >
                복제
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
