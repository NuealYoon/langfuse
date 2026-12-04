/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { z } from "zod";
import { parseCsvClient } from "@/src/features/datasets/lib/csv/helpers";
import { DialogBody } from "@/src/components/ui/dialog";
import { Dropzone } from "@/src/components/design-system/Dropzone/Dropzone";
import type { CsvPreviewResult } from "@/src/features/datasets/lib/csv/types";

export const MAX_FILE_SIZE_BYTES = 1024 * 1024 * 1 * 10; // 10MB
const ACCEPTED_FILE_TYPES = ["text/csv"] as const;

const FileSchema = z.object({
  type: z.enum([...ACCEPTED_FILE_TYPES]),
  size: z.number().min(1),
});

export const UploadDatasetCsv = ({
  setPreview,
  setCsvFile,
}: {
  setPreview: (preview: CsvPreviewResult | null) => void;
  setCsvFile: (file: File | null) => void;
}) => {
  const handleFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;

    const result = FileSchema.safeParse(file);
    if (!result.success) {
      showErrorToast(
        "파일 종류가 맞지 않습니다",
        "올바른 CSV 파일을 고르세요",
        {
          operation: "dataset_items.import",
          errorOrigin: "frontend",
          errorCategory: "user_input",
        },
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      showErrorToast("파일이 너무 큽니다", "파일은 10MB까지 올릴 수 있습니다", {
        operation: "dataset_items.import",
        errorOrigin: "frontend",
        errorCategory: "resource_limit",
      });
      return;
    }

    try {
      setCsvFile(file);
      const preview = await parseCsvClient(file, {
        isPreview: true,
        collectSamples: true,
      });

      if (!Boolean(preview.columns.length)) {
        showErrorToast(
          "CSV가 올바르지 않습니다",
          "CSV에는 열이 하나 이상 있어야 합니다",
          {
            operation: "dataset_items.import",
            errorOrigin: "frontend",
            errorCategory: "user_input",
          },
        );
        return;
      }

      setPreview(preview);
    } catch (error) {
      showErrorToast(
        "CSV를 읽지 못했습니다",
        error instanceof Error ? error.message : "알 수 없는 오류",
        {
          operation: "dataset_items.import",
          errorOrigin: "frontend",
          errorCategory: "user_input",
        },
      );
    }
  };

  return (
    <DialogBody className="border-t">
      <Card className="h-full items-center justify-center border-none">
        <CardHeader className="text-center">
          <CardTitle className="text-lg">데이터셋에 항목 추가</CardTitle>
          <CardDescription>
            파일을 올리거나, 직접 적거나, SDK/API로 데이터셋에 항목을 추가하세요
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Dropzone
            onDrop={handleFiles}
            accept={{ "text/csv": [".csv"] }}
            isDisabled={false}
            maxFiles={1}
            maxSize={MAX_FILE_SIZE_BYTES}
            minSize={undefined}
            onError={undefined}
            src={undefined}
            variant="panel"
          />
        </CardContent>
      </Card>
    </DialogBody>
  );
};
