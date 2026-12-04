import type { DatasetItemDomain } from "@langfuse/shared";
import DiffViewer from "@/src/components/DiffViewer";
import { Accordion } from "@/src/components/design-system/Accordion/Accordion";
import { stringifyDatasetItemData } from "../utils/datasetItemUtils";

type DatasetItemDiffViewProps = {
  selectedVersion: DatasetItemDomain;
  latestVersion: DatasetItemDomain;
};

export const DatasetItemDiffView = ({
  selectedVersion,
  latestVersion,
}: DatasetItemDiffViewProps) => {
  return (
    <div className="space-y-4">
      <div className="w-full">
        <Accordion type="multiple" defaultValue={["input", "output"]}>
          <Accordion.Item value="input">
            <Accordion.Trigger>입력</Accordion.Trigger>
            <Accordion.Content>
              <div className="pb-4">
                <DiffViewer
                  oldString={stringifyDatasetItemData(selectedVersion.input)}
                  newString={stringifyDatasetItemData(latestVersion.input)}
                  oldLabel="고른 버전"
                  newLabel="최신 버전"
                />
              </div>
            </Accordion.Content>
          </Accordion.Item>

          <Accordion.Item value="output">
            <Accordion.Trigger>기대 답</Accordion.Trigger>
            <Accordion.Content>
              <div className="pb-4">
                <DiffViewer
                  oldString={stringifyDatasetItemData(
                    selectedVersion.expectedOutput,
                  )}
                  newString={stringifyDatasetItemData(
                    latestVersion.expectedOutput,
                  )}
                  oldLabel="고른 버전"
                  newLabel="최신 버전"
                />
              </div>
            </Accordion.Content>
          </Accordion.Item>

          <Accordion.Item value="metadata">
            <Accordion.Trigger>덧붙인 정보</Accordion.Trigger>
            <Accordion.Content>
              <div className="pb-4">
                <DiffViewer
                  oldString={stringifyDatasetItemData(selectedVersion.metadata)}
                  newString={stringifyDatasetItemData(latestVersion.metadata)}
                  oldLabel="고른 버전"
                  newLabel="최신 버전"
                />
              </div>
            </Accordion.Content>
          </Accordion.Item>
        </Accordion>
      </div>
    </div>
  );
};
