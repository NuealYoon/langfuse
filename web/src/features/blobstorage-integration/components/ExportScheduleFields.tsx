import { useWatch } from "react-hook-form";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { Input } from "@/src/components/ui/input";
import { SelectInput } from "@/src/components/design-system/SelectInput/SelectInput";
import {
  BlobStorageExportMode,
  BlobStorageIntegrationFileType,
} from "@langfuse/shared";
import { type BlobStorageFormControl } from "@/src/features/blobstorage-integration/components/formValues";

// Frequency, file type, and export mode (with the custom start date when the
// mode requires one).
export const ExportScheduleFields = ({
  control,
}: {
  control: BlobStorageFormControl;
}) => {
  const watchedExportMode = useWatch({ control, name: "exportMode" });

  return (
    <>
      <FormField
        control={control}
        name="exportFrequency"
        render={({ field }) => (
          <FormItem>
            <FormLabel>내보내는 주기</FormLabel>
            <FormControl>
              <SelectInput
                value={field.value}
                onValueChange={field.onChange}
                placeholder="주기 고르기"
                options={[
                  { value: "every_20_minutes", label: "20분마다" },
                  { value: "hourly", label: "매시간" },
                  { value: "daily", label: "매일" },
                  { value: "weekly", label: "매주" },
                ]}
              />
            </FormControl>
            <FormDescription>
              데이터를 얼마나 자주 내보낼지 정합니다. 바꾼 내용은 다음 실행부터
              적용됩니다.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="fileType"
        render={({ field }) => (
          <FormItem>
            <FormLabel>파일 종류</FormLabel>
            <FormControl>
              <SelectInput
                value={field.value}
                onValueChange={field.onChange}
                placeholder="파일 종류 고르기"
                options={[
                  {
                    value: BlobStorageIntegrationFileType.PARQUET,
                    label: "Parquet",
                  },
                  {
                    value: BlobStorageIntegrationFileType.JSONL,
                    label: "JSONL",
                  },
                  {
                    value: BlobStorageIntegrationFileType.CSV,
                    label: "CSV",
                  },
                  {
                    value: BlobStorageIntegrationFileType.JSON,
                    label: "JSON",
                  },
                ]}
              />
            </FormControl>
            <FormDescription>
              {field.value === BlobStorageIntegrationFileType.PARQUET
                ? "Apache Parquet은 ClickHouse가 압축해 만드는 열 방식 이진 형식입니다. Gzip 압축은 적용되지 않습니다."
                : "내보낼 데이터의 파일 형식입니다."}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="exportMode"
        render={({ field }) => (
          <FormItem>
            <FormLabel>내보내는 범위</FormLabel>
            <FormControl>
              <SelectInput
                value={field.value}
                onValueChange={field.onChange}
                placeholder="내보내는 범위 고르기"
                options={[
                  {
                    value: BlobStorageExportMode.FULL_HISTORY,
                    label: "전체 기록",
                  },
                  {
                    value: BlobStorageExportMode.FROM_TODAY,
                    label: "오늘부터",
                  },
                  {
                    value: BlobStorageExportMode.FROM_CUSTOM_DATE,
                    label: "날짜 직접 정하기",
                  },
                ]}
              />
            </FormControl>
            <FormDescription>
              언제부터의 데이터를 내보낼지 고르세요. 「오늘부터」와 「날짜 직접
              정하기」는 그 날짜 전의 데이터를 내보내지 않습니다.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      {watchedExportMode === BlobStorageExportMode.FROM_CUSTOM_DATE && (
        <FormField
          control={control}
          name="exportStartDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>내보내기 시작 날짜</FormLabel>
              <FormControl>
                <Input
                  type="date"
                  max={(() => {
                    const t = new Date();
                    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
                  })()}
                  value={
                    field.value instanceof Date
                      ? field.value.toISOString().split("T")[0]
                      : ""
                  }
                  onChange={(e) => {
                    const date = e.target.value
                      ? new Date(e.target.value)
                      : null;
                    field.onChange(date);
                  }}
                  placeholder="시작 날짜 고르기"
                />
              </FormControl>
              <FormDescription>
                이 날짜 전의 데이터는 내보내지 않습니다
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </>
  );
};
