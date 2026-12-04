/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { type ColumnDefinition, type FilterState } from "@langfuse/shared";
import { useState } from "react";

import { Button } from "@/src/components/ui/button";
import {
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { InlineFilterBuilder } from "@/src/features/filters/components/filter-builder";

export type ModernSessionFilterDialogViewActions =
  | { type: "none" }
  | {
      type: "create";
      onCreate: (filters: FilterState) => void;
    }
  | {
      type: "update";
      viewName: string;
      isUpdating: boolean;
      onCreate: (filters: FilterState) => void;
      onUpdate: (filters: FilterState) => void;
    };

type ModernSessionFilterDialogContentProps = {
  initialFilters: FilterState;
  filterColumns: ColumnDefinition[];
  filterColumnsWithCustomSelect: string[];
  viewActions: ModernSessionFilterDialogViewActions;
  onCancel: () => void;
  onApplyFilters: (filters: FilterState) => void;
};

export function ModernSessionFilterDialogContent({
  initialFilters,
  filterColumns,
  filterColumnsWithCustomSelect,
  viewActions,
  onCancel,
  onApplyFilters,
}: ModernSessionFilterDialogContentProps) {
  const [filters, setFilters] = useState(initialFilters);

  return (
    <DialogContent size="lg">
      <DialogHeader>
        <DialogTitle>Observation 거르기</DialogTitle>
      </DialogHeader>
      <DialogBody className="overflow-y-auto">
        <InlineFilterBuilder
          columns={filterColumns}
          filterState={filters}
          onChange={setFilters}
          columnsWithCustomSelect={filterColumnsWithCustomSelect}
        />
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>
          취소
        </Button>
        {viewActions.type !== "none" ? (
          <Button
            variant="outline"
            onClick={() => viewActions.onCreate(filters)}
          >
            새 보기로 저장
          </Button>
        ) : null}
        {viewActions.type === "update" ? (
          <Button
            variant="outline"
            loading={viewActions.isUpdating}
            onClick={() => viewActions.onUpdate(filters)}
          >
            「{viewActions.viewName}」 고치기
          </Button>
        ) : null}
        <Button onClick={() => onApplyFilters(filters)}>필터 적용</Button>
      </DialogFooter>
    </DialogContent>
  );
}
