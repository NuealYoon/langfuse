/* eslint-disable no-nested-ternary */
import { useFormState, useWatch } from "react-hook-form";
import { AlertTriangle } from "@langfuse/icons";
import { Alert } from "@/src/components/design-system/Alert/Alert";
import {
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import {
  AnalyticsIntegrationExportSource,
  BlobStorageIntegrationFileType,
  EXPORT_FIELD_GROUP_OPTIONS,
  SCORE_EXPORT_CORE_FIELD_GROUP_OPTION,
  SCORE_EXPORT_FIELD_GROUP_OPTIONS,
  TRACE_EXPORT_FIELD_GROUP_OPTIONS,
} from "@langfuse/shared";
import { type BlobStorageFormControl } from "@/src/features/blobstorage-integration/components/formValues";
import { FieldGroupCheckbox } from "@/src/features/blobstorage-integration/components/FieldGroupCheckbox";

// Field-group checkboxes; descriptions and available groups depend on the
// selected export source and file type.
export const ExportFieldGroupsField = ({
  control,
}: {
  control: BlobStorageFormControl;
}) => {
  const [watchedExportSource, watchedFileType] = useWatch({
    control,
    name: ["exportSource", "fileType"],
  });
  const { errors } = useFormState({ control, name: "exportFieldGroups" });
  const isParquetExport =
    watchedFileType === BlobStorageIntegrationFileType.PARQUET;
  // The legacy observations table contains fewer columns than the enriched
  // observations, so the per-group field lists differ for legacy-only exports.
  const isLegacyOnlyExport =
    watchedExportSource ===
    AnalyticsIntegrationExportSource.TRACES_OBSERVATIONS;
  // Traces and legacy observations are only exported for the legacy and mixed
  // sources; an EVENTS-only export produces scores and enriched observations.
  const includesLegacyExport =
    watchedExportSource ===
      AnalyticsIntegrationExportSource.TRACES_OBSERVATIONS ||
    watchedExportSource ===
      AnalyticsIntegrationExportSource.TRACES_OBSERVATIONS_EVENTS;

  const describeObservationGroup = (
    option: (typeof EXPORT_FIELD_GROUP_OPTIONS)[number],
  ) => {
    if (isParquetExport) {
      return isLegacyOnlyExport
        ? option.legacyParquetDescription
        : option.parquetDescription;
    }
    return isLegacyOnlyExport ? option.legacyDescription : option.description;
  };

  return (
    <FormField
      control={control}
      name="exportFieldGroups"
      render={({ field }) => (
        <FormItem>
          <FormLabel>내보낼 항목 묶음</FormLabel>
          <FormDescription>
            내보낼 항목 묶음을 고르세요. 큰 묶음(예: 입력 · 출력)을 빼면 크기가
            줄고, 개인 정보가 들어갈 수 있는 묶음(예: 덧붙인 정보)을 빼면 사용자
            데이터를 저장하지 않습니다.
            {includesLegacyExport
              ? isLegacyOnlyExport
                ? " 보강된 Observation에만 있는 묶음(예: Trace Context)은 지금 고른 데이터에서 쓸 수 없습니다."
                : " 보강된 Observation에만 있는 항목(예: Trace Context)은 옛 방식의 Observation을 내보낼 때 빠집니다."
              : ""}
          </FormDescription>
          {includesLegacyExport && (
            <>
              <div className="text-sm font-bold">Trace</div>
              <div className="mt-2 space-y-2">
                {TRACE_EXPORT_FIELD_GROUP_OPTIONS.map((option) =>
                  option.value === "trace_core" ? (
                    <FieldGroupCheckbox
                      key={option.value}
                      id="field-group-trace-core"
                      required
                      label={option.label}
                      description={option.description}
                    />
                  ) : (
                    <FieldGroupCheckbox
                      key={option.value}
                      value={option.value}
                      label={option.label}
                      description={option.description}
                      selected={field.value ?? []}
                      onChange={field.onChange}
                    />
                  ),
                )}
              </div>
              <Alert variant="warning" size="sm" icon={AlertTriangle}>
                <Alert.Description>
                  Trace의 항목 묶음은 여기서만 정할 수 있습니다. 공개 API에는
                  나오지 않고, API로 항목 묶음을 고쳐도 여기서 고른 것은
                  그대로입니다.
                </Alert.Description>
              </Alert>
            </>
          )}
          <div className="text-sm font-bold">Observation</div>
          <div className="mt-2 space-y-2">
            {EXPORT_FIELD_GROUP_OPTIONS.filter(
              // Hide no-op groups (no legacy columns) for legacy-only
              // exports; a saved selection is kept and applies again if
              // the source is migrated to enriched observations.
              (option) => !isLegacyOnlyExport || option.includedInLegacyExport,
            ).map((option) =>
              option.value === "core" ? (
                <FieldGroupCheckbox
                  key={option.value}
                  id="field-group-core"
                  required
                  label={option.label}
                  description={describeObservationGroup(option)}
                />
              ) : (
                <FieldGroupCheckbox
                  key={option.value}
                  value={option.value}
                  label={option.label}
                  description={describeObservationGroup(option)}
                  selected={field.value ?? []}
                  onChange={field.onChange}
                />
              ),
            )}
          </div>
          <div className="text-sm font-bold">점수</div>
          <div className="mt-2 space-y-2">
            <FieldGroupCheckbox
              id="field-group-score-core"
              required
              label={SCORE_EXPORT_CORE_FIELD_GROUP_OPTION.label}
              description={SCORE_EXPORT_CORE_FIELD_GROUP_OPTION.description}
            />
            {SCORE_EXPORT_FIELD_GROUP_OPTIONS.map((option) => (
              <FieldGroupCheckbox
                key={option.value}
                value={option.value}
                label={option.label}
                description={option.description}
                selected={field.value ?? []}
                onChange={field.onChange}
              />
            ))}
          </div>
          <FormMessage>{errors.exportFieldGroups?.message}</FormMessage>
        </FormItem>
      )}
    />
  );
};
