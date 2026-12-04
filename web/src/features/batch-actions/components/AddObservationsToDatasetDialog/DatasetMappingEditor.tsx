/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { useStore } from "zustand";
import { Plus } from "@langfuse/icons";
import { Button } from "@/src/components/ui/button";
import { Combobox } from "@/src/components/ui/Combobox";
import { Skeleton } from "@/src/components/ui/skeleton";
import { DialogBody, DialogFooter } from "@/src/components/ui/dialog";
import { DatasetItemEditorLayout } from "@/src/features/datasets/components/DatasetItemEditorLayout";
import { DatasetItemPreviewField } from "@/src/features/datasets/components/DatasetItemPreviewField";
import { MappingStep } from "./MappingStep";
import type { DatasetMappingStore } from "./datasetMappingStore";
import { prepareDatasetMapping } from "./prepareDatasetMapping";
import type { DatasetInfo, ObservationPreviewData } from "./types";

export function DatasetMappingEditor({
  store,
  datasets,
  observation,
  loading,
  unavailable,
  onRetry,
  count,
  onClose,
  onSubmit,
}: {
  store: DatasetMappingStore;
  datasets: DatasetInfo[];
  observation: ObservationPreviewData | null;
  loading: boolean;
  unavailable: boolean;
  onRetry: () => void;
  count: number;
  onClose: () => void;
  onSubmit: (dataset: DatasetInfo | null) => Promise<void>;
}) {
  const datasetId = useStore(store, (state) => state.datasetId);
  const createdDataset = useStore(store, (state) => state.createdDataset);
  const mapping = useStore(store, (state) => state.mapping);
  const pending = useStore(
    store,
    (state) => state.submission.status === "pending",
  );
  const actions = store.getState().actions;
  const options =
    createdDataset &&
    !datasets.some((dataset) => dataset.id === createdDataset.id)
      ? [...datasets, createdDataset]
      : datasets;
  const dataset = options.find((option) => option.id === datasetId) ?? null;
  const fields = prepareDatasetMapping(mapping, observation, dataset);
  const valid = fields.every((field) => field.errors.length === 0);
  return (
    <>
      <DialogBody className="min-h-0 overflow-hidden p-0">
        <DatasetItemEditorLayout
          selector={
            <div className="flex items-end gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="text-sm font-bold">넣을 데이터셋</span>
                <Combobox
                  name="Target dataset"
                  options={options.map((option) => ({
                    value: option.id,
                    label: option.name,
                  }))}
                  value={datasetId ?? undefined}
                  onValueChange={(id) => {
                    const selected = options.find((option) => option.id === id);
                    if (selected) actions.selectDataset(selected);
                  }}
                  placeholder="데이터셋 고르기"
                  searchPlaceholder="데이터셋 찾기..."
                  emptyText="데이터셋이 없습니다."
                  disabled={pending}
                />
              </div>
              <Button
                variant="outline"
                onClick={() => actions.setScreen("create")}
                disabled={pending}
              >
                <Plus size="base" color="default" />
                데이터셋 새로 만들기
              </Button>
            </div>
          }
          previewDescription={`고른 것 가운데 첫 Observation의 값입니다. 같은 연결을 Observation ${count}개 모두에 적용합니다.`}
          preview={
            loading ? (
              <Skeleton className="h-48 w-full" />
            ) : (
              <DatasetMappingPreview
                fields={fields}
                unavailable={unavailable}
                onRetry={onRetry}
              />
            )
          }
        >
          <fieldset
            disabled={pending}
            inert={pending}
            className="flex min-w-0 flex-col gap-6"
          >
            {fields.map((field) => (
              <MappingStep
                key={field.key}
                field={field}
                config={mapping[field.key]}
                onConfigChange={(config) =>
                  actions.changeMapping(field.key, config)
                }
                observationData={observation}
              />
            ))}
          </fieldset>
        </DatasetItemEditorLayout>
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" disabled={pending} onClick={onClose}>
          취소
        </Button>
        <Button
          disabled={!dataset || !valid || loading || unavailable || count === 0}
          loading={pending}
          onClick={() => onSubmit(dataset)}
        >
          Observation {count}개 추가
        </Button>
      </DialogFooter>
    </>
  );
}

function DatasetMappingPreview({
  fields,
  unavailable,
  onRetry,
}: {
  fields: ReturnType<typeof prepareDatasetMapping>;
  unavailable: boolean;
  onRetry: () => void;
}) {
  if (unavailable)
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-muted-foreground text-sm">
          미리 보기를 불러오지 못했습니다.
        </p>
        <Button variant="outline" onClick={onRetry}>
          다시 시도
        </Button>
      </div>
    );
  return (
    <>
      {fields.map((field) => (
        <DatasetItemPreviewField
          key={field.key}
          label={field.label}
          value={field.value}
          feedback={
            (field.errors.length > 0 || field.warnings.length > 0) && (
              <div className="flex flex-col gap-1 border-t px-3 py-2 text-xs">
                {field.errors.map((error, index) => (
                  <p key={index} className="text-destructive" role="alert">
                    {error}
                  </p>
                ))}
                {field.warnings.map((warning, index) => (
                  <p key={index} className="text-muted-foreground">
                    {warning}
                  </p>
                ))}
              </div>
            )
          }
        />
      ))}
    </>
  );
}
