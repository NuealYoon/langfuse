/* eslint-disable @repo/no-margin-on-root-elements */
import { type MultiSelect } from "@/src/components/table/data-table-toolbar";
import { Button } from "@/src/components/ui/button";
import { numberFormatter } from "@/src/utils/numbers";

export function DataTableSelectAllBanner({
  selectAll,
  setSelectAll,
  setRowSelection,
  pageSize,
  totalCount,
  approximateCount,
}: MultiSelect) {
  const totalPages = totalCount ? Math.ceil(totalCount / pageSize) : null;
  // Hide the precise number when the row count is not the affected-entity count.
  const exactCount = approximateCount ? null : totalCount;

  return (
    <div className="bg-light-blue/40 dark:bg-light-blue/50 @container mb-2 flex flex-wrap items-center justify-center gap-2 rounded-sm p-2">
      {selectAll ? (
        <span className="text-sm">
          <span className="font-bold">
            {exactCount === null
              ? "조건에 맞는 항목"
              : `항목 ${numberFormatter(exactCount, 0)}개`}
          </span>
          {exactCount === null ? "을 " : "를 "}모두 골랐습니다.{" "}
          <Button
            variant="ghost"
            className="text-accent-dark-blue hover:text-accent-dark-blue/80 h-auto p-0 font-bold"
            onClick={() => {
              setSelectAll(false);
              setRowSelection({});
            }}
          >
            고른 것 지우기
          </Button>
        </span>
      ) : (
        <span className="text-sm">
          이 쪽의 항목{" "}
          <span className="font-bold">{numberFormatter(pageSize, 0)}</span>개를
          모두 골랐습니다.{" "}
          <Button
            variant="ghost"
            className="text-accent-dark-blue hover:text-accent-dark-blue/80 h-auto p-0 font-bold"
            onClick={() => {
              setSelectAll(true);
            }}
          >
            {exactCount === null || totalPages === null
              ? "조건에 맞는 항목 모두 고르기"
              : `${numberFormatter(totalPages, 0)}쪽에 있는 항목 ${numberFormatter(exactCount, 0)}개 모두 고르기`}
          </Button>
        </span>
      )}
    </div>
  );
}
