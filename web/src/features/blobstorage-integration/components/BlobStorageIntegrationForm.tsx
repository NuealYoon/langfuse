import { useMemo, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Switch } from "@/src/components/design-system/Switch/Switch";
import {
  type AnalyticsIntegrationExportSource,
  BlobStorageIntegrationFileType,
  type ExportSourceContext,
} from "@langfuse/shared";
import {
  blobStorageIntegrationFormSchema,
  type BlobStorageIntegrationFormSchema,
} from "@/src/features/blobstorage-integration/types";
import { isExportSourceSelectable } from "@/src/features/analytics-integrations/exportSource";
import { type BlobStorageFormValues } from "@/src/features/blobstorage-integration/components/formValues";
import { StorageProviderFields } from "@/src/features/blobstorage-integration/components/StorageProviderFields";
import { ExportScheduleFields } from "@/src/features/blobstorage-integration/components/ExportScheduleFields";
import { ExportSourceField } from "@/src/features/blobstorage-integration/components/ExportSourceField";
import { ExportFieldGroupsField } from "@/src/features/blobstorage-integration/components/ExportFieldGroupsField";
import { type RevealableExternalId } from "@/src/ee/features/storage-role-auth/components/types";

// Disposable draft layer. The container mounts one instance per entity
// identity (project + config existence, via React key) after all async
// inputs have resolved. Initial state flows in once through defaultValues;
// edits flow out only through onSubmit. There is deliberately no reset
// logic and no tRPC access here — a stale draft is discarded by remount,
// never patched in place.
export const BlobStorageIntegrationForm = ({
  initialValues,
  exportSourceCtx,
  persistedExportSource,
  crossAccountRoleArn,
  roleAuthRequiresUpgrade = false,
  externalId,
  isSaving,
  onSubmit,
  children,
}: {
  initialValues: BlobStorageFormValues;
  exportSourceCtx: ExportSourceContext;
  persistedExportSource: AnalyticsIntegrationExportSource | null | undefined;
  crossAccountRoleArn: string | null;
  // The deployment offers IAM role auth, but the plan does not.
  roleAuthRequiresUpgrade?: boolean;
  externalId: RevealableExternalId;
  isSaving: boolean;
  // Call `onSaved` with the stored `enabled` once the values are persisted; a
  // failed save never calls it, so the draft stays dirty.
  onSubmit: (
    values: BlobStorageIntegrationFormSchema,
    onSaved: (saved: { enabled: boolean }) => void,
  ) => void;
  // Entity-scoped action buttons (Validate / Run Now / Reset) rendered by
  // the container next to Save — they act on the persisted entity, not on
  // this draft. `isDirty` lets them refuse to act while the draft has
  // unsaved edits that the persisted entity does not reflect.
  children?: (state: { isDirty: boolean }) => ReactNode;
}) => {
  // Block the save when the persisted source is no longer selectable rather
  // than silently rewriting it (LFE-10296). The policy context is fixed for
  // the lifetime of this mount: it derives from the project and config
  // identity, and any identity change remounts the form via the container key.
  const formSchema = useMemo(
    () =>
      blobStorageIntegrationFormSchema.superRefine((data, ctx) => {
        if (!isExportSourceSelectable(data.exportSource, exportSourceCtx)) {
          ctx.addIssue({
            code: "custom",
            path: ["exportSource"],
            message:
              "이 서버에서는 쓸 수 없는 내보낼 데이터입니다. 저장하려면 쓸 수 있는 것을 고르세요.",
          });
        }
      }),
    [exportSourceCtx],
  );

  const blobStorageForm = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: initialValues,
  });

  const control = blobStorageForm.control;
  const fileType = useWatch({ control, name: "fileType" });
  const { isDirty } = blobStorageForm.formState;

  // After a successful save, the submitted values become the clean baseline.
  // Same-entity saves do not remount (see container key), so without this the
  // draft would stay dirty. keepValues preserves anything typed mid-save. The
  // server can store the export disabled (a new IAM role external ID), so the
  // switch follows the stored value.
  const submit = blobStorageForm.handleSubmit((values) => {
    const submitted = blobStorageForm.getValues();
    onSubmit(values, (saved) => {
      blobStorageForm.reset(
        { ...submitted, enabled: saved.enabled },
        { keepValues: true },
      );
      if (saved.enabled !== submitted.enabled) {
        blobStorageForm.setValue("enabled", saved.enabled);
      }
    });
  });

  return (
    <Form {...blobStorageForm}>
      <form className="space-y-3" onSubmit={submit}>
        <StorageProviderFields
          control={control}
          setValue={blobStorageForm.setValue}
          crossAccountRoleArn={crossAccountRoleArn}
          roleAuthRequiresUpgrade={roleAuthRequiresUpgrade}
          externalId={externalId}
        />
        <ExportScheduleFields control={control} />
        <ExportSourceField
          control={control}
          persistedExportSource={persistedExportSource}
          exportSourceCtx={exportSourceCtx}
        />
        <ExportFieldGroupsField control={control} />
        {/* Parquet compresses internally — gzip does not apply. */}
        {fileType !== BlobStorageIntegrationFileType.PARQUET && (
          <FormField
            control={control}
            name="compressed"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Gzip 압축</FormLabel>
                <FormControl>
                  <div className="mt-1 ml-4">
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </div>
                </FormControl>
                <FormDescription>
                  내보낸 파일을 gzip으로 압축합니다(.csv.gz, .json.gz,
                  .jsonl.gz)
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        <FormField
          control={control}
          name="enabled"
          render={({ field }) => (
            <FormItem>
              <FormLabel>내보내기 켜기</FormLabel>
              <FormControl>
                <div className="mt-1 ml-4">
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
      <div className="mt-8 flex gap-2">
        <Button loading={isSaving} onClick={submit}>
          저장
        </Button>
        {children?.({ isDirty })}
      </div>
    </Form>
  );
};
