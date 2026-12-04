/* eslint-disable no-nested-ternary */
import { useState } from "react";
import { ExpandToggle } from "@/src/components/design-system/ExpandToggle/ExpandToggle";
import { Alert } from "@/src/components/design-system/Alert/Alert";
import { type BulkDatasetItemValidationError } from "@langfuse/shared";

type CsvImportValidationErrorProps = {
  errors: BulkDatasetItemValidationError[];
};

export const CsvImportValidationError: React.FC<
  CsvImportValidationErrorProps
> = ({ errors }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const errorCount = errors.length;
  const hasMoreThan10 = errorCount >= 10; // Backend might limit errors

  return (
    <div className="mt-4">
      <Alert variant="destructive">
        <Alert.Title>스키마 검사를 통과하지 못했습니다</Alert.Title>
        <Alert.Description>
          <div className="mt-2 flex flex-col gap-3">
            <p className="text-sm">
              {hasMoreThan10
                ? `항목 ${errorCount}개 이상이 검사를 통과하지 못했습니다. 처음 오류 ${errorCount}개를 보여 줍니다.`
                : `항목 ${errorCount}개가 검사를 통과하지 못했습니다.`}
            </p>
            <p className="text-muted-foreground text-sm">
              CSV 자료가 이 데이터셋의 스키마와 맞지 않습니다. CSV 파일의 오류를
              고친 뒤 다시 가져오세요.
            </p>

            <ExpandToggle
              variant="icon"
              expanded={isExpanded}
              label="오류 자세히 보기"
              expandedLabel="오류 자세히 숨기기"
              onExpandedChange={setIsExpanded}
            />

            {isExpanded && (
              <div className="border-destructive/20 bg-destructive/5 mt-3 max-h-[400px] space-y-3 overflow-y-auto rounded-md border p-3">
                {errors.map((error, idx) => (
                  <div
                    key={`${error.itemIndex}-${error.field}`}
                    className="border-destructive/10 space-y-1 border-b pb-3 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground font-mono text-xs">
                        #{idx + 1}
                      </span>
                      <span className="text-sm font-bold">
                        CSV 줄 {error.itemIndex + 2}:{" "}
                        {error.field === "input"
                          ? "입력"
                          : error.field === "metadata"
                            ? "덧붙인 정보"
                            : "기대 답"}
                      </span>
                    </div>

                    <ul className="ml-6 space-y-1 text-sm">
                      {error.errors.map((err, errIdx) => (
                        <li key={errIdx} className="text-destructive">
                          {err.path !== "/" && (
                            <span className="text-muted-foreground font-mono text-xs">
                              {err.path}:{" "}
                            </span>
                          )}
                          {err.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

                {hasMoreThan10 && (
                  <p className="text-muted-foreground pt-2 text-xs">
                    이 오류를 고친 뒤 다른 검사 문제가 있는지 확인하세요.
                  </p>
                )}
              </div>
            )}
          </div>
        </Alert.Description>
      </Alert>
    </div>
  );
};
