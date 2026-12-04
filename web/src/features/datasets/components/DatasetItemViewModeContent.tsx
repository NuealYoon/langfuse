import type { DatasetItemDomain } from "@langfuse/shared";
import {
  stringifyDatasetItemData,
  type DatasetSchema,
} from "../utils/datasetItemUtils";
import { DatasetItemFields } from "@/src/features/datasets/components/DatasetItemFields";
import { type DatasetItemRenderMode } from "@/src/features/datasets/components/DatasetItemField";

type DatasetItemViewModeContentProps = {
  item: DatasetItemDomain | null;
  isLoading: boolean;
  dataset: DatasetSchema | null;
  renderMode: DatasetItemRenderMode;
};

/**
 * Renders the latest version of a dataset item in view mode.
 * Handles loading and not-found states.
 */
export const DatasetItemViewModeContent = ({
  item,
  isLoading,
  dataset,
  renderMode,
}: DatasetItemViewModeContentProps) => {
  if (isLoading) {
    return <div className="text-muted-foreground text-sm">불러오는 중...</div>;
  }

  if (item === null) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <div className="text-muted-foreground">
          <p className="text-lg font-bold">데이터셋 문항을 찾을 수 없습니다</p>
          <p className="mt-2 text-sm">
            이 데이터셋 문항은 없거나 지워졌습니다.
          </p>
        </div>
      </div>
    );
  }

  return (
    <DatasetItemFields
      values={{
        input: stringifyDatasetItemData(item.input),
        expectedOutput: stringifyDatasetItemData(item.expectedOutput),
        metadata: stringifyDatasetItemData(item.metadata),
      }}
      dataset={dataset}
      editable={false}
      renderMode={renderMode}
      projectId={item.projectId}
      datasetItemId={item.id}
    />
  );
};
