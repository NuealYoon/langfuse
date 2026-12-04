/* eslint-disable react/no-unstable-nested-components */
import { type ReactNode } from "react";
import { Copy, Pencil, Trash } from "@langfuse/icons";
import { type LangfuseColumnDef } from "@/src/components/table/types";
import { type PaginationBarProps } from "@/src/components/design-system/PaginationBar/PaginationBar";
import { type TableProps } from "@/src/components/design-system/table/Table";
import {
  SettingsTable,
  type SettingsTableProps,
} from "@/src/components/SettingsTable/SettingsTable";
import { type RowHeight } from "@/src/components/table/data-table-row-height-switch";
import { createBadgeTableColumn } from "@/src/components/design-system/table/columns/createBadgeTableColumn";
import { createDateTableColumn } from "@/src/components/design-system/table/columns/createDateTableColumn";
import { createTextTableColumn } from "@/src/components/design-system/table/columns/createTextTableColumn";
import {
  type GetModelResult,
  type PriceUnit,
  priceUnitLabels,
} from "@/src/features/models/validation";
import { PriceBreakdownTooltip } from "@/src/features/models/components/PriceBreakdownTooltip";

export type ModelTableRow = {
  modelId: string;
  maintainer: "User" | "Langfuse";
  modelName: string;
  matchPattern: string;
  prices?: Record<string, number>;
  serverResponse: GetModelResult;
};

const modelConfigDescriptions = {
  modelName:
    "표준 모델 이름입니다. 들어온 generation이 `matchPattern`에 맞으면 이 이름이 붙습니다.",
  matchPattern: "generation의 `model` 값을 모델 가격에 맞추는 정규식",
  startDate:
    "가격을 적용하기 시작하는 날짜입니다. 비워 두면 더 새로운 버전이 없는 동안 쓰입니다.",
  prices: "사용 종류별 가격",
  maintainer:
    "모델을 관리하는 곳입니다. Langfuse가 관리하는 모델은 복제할 수 있고, 사용자가 관리하는 모델은 고치거나 지울 수 있습니다. Langfuse 모델을 대신하려면 같은 이름으로 모델을 만드세요.",
  lastUsed: "이 모델을 쓴 마지막 generation의 시작 시간",
} as const;

export function ModelDefinitionsTable({
  data,
  pagination,
  search,
  rowHeight,
  onRowHeightChange,
  priceUnit,
  priceUnitMultiplier,
  priceUnitSelector,
  lastUsed,
  toolbarActions,
  modelActions,
  onRowClick,
}: {
  data: TableProps<ModelTableRow>["data"];
  pagination: PaginationBarProps;
  search: { value: string; onChange: (value: string) => void };
  rowHeight: RowHeight;
  onRowHeightChange: (height: RowHeight) => void;
  priceUnit: PriceUnit;
  priceUnitMultiplier: number;
  priceUnitSelector?: ReactNode;
  lastUsed?: Record<string, Date>;
  toolbarActions?: SettingsTableProps<ModelTableRow>["toolbarActions"];
  modelActions: {
    canEdit: boolean;
    onClone: (model: ModelTableRow) => void;
    onEdit: (model: ModelTableRow) => void;
    onDelete: (model: ModelTableRow) => void;
  };
  onRowClick: (model: ModelTableRow) => void;
}) {
  const columns: LangfuseColumnDef<ModelTableRow>[] = [
    createTextTableColumn<ModelTableRow>({
      accessorKey: "modelName",
      header: "모델 이름",
      headerTooltip: {
        description: modelConfigDescriptions.modelName,
      },
      size: 120,
    }),
    createBadgeTableColumn<ModelTableRow>({
      accessorKey: "maintainer",
      header: "관리하는 곳",
      headerTooltip: {
        description: modelConfigDescriptions.maintainer,
      },
      size: 60,
      range: "decorative",
      getBadge: (maintainer) => ({
        value: maintainer,
        variant: maintainer === "Langfuse" ? "teal" : "blue",
      }),
    }),
    createTextTableColumn<ModelTableRow>({
      accessorKey: "matchPattern",
      headerTooltip: {
        description: modelConfigDescriptions.matchPattern,
      },
      header: "맞춤 패턴",
      size: 200,
    }),
    {
      accessorKey: "prices",
      id: "prices",
      header: () => {
        return (
          <div className="flex items-center gap-2">
            <span>가격({priceUnitLabels[priceUnit]})</span>
            {priceUnitSelector}
          </div>
        );
      },
      size: 120,
      cell: ({ row }) => {
        const prices: Record<string, number> | undefined =
          row.getValue("prices");

        if (!prices) return;

        return (
          <PriceBreakdownTooltip
            modelName={row.original.modelName}
            prices={prices}
            priceUnit={priceUnit}
            priceUnitMultiplier={priceUnitMultiplier}
            rowHeight={rowHeight}
          />
        );
      },
      enableHiding: true,
    },
    createDateTableColumn<ModelTableRow>({
      accessorFn: () => undefined,
      id: "lastUsed",
      header: "마지막 사용",
      emptyValue: "-",
      headerTooltip: {
        description: modelConfigDescriptions.lastUsed,
      },
      enableHiding: true,
      size: 120,
      getValue: (_, { row }) => {
        if (!lastUsed) return { type: "loading" };
        return lastUsed[row.original.modelId];
      },
    }),
  ];

  return (
    <SettingsTable
      tableName="models"
      columns={columns}
      actions={(model) =>
        model.maintainer === "Langfuse"
          ? [
              {
                id: "clone",
                type: "item",
                title: "모델 복제",
                icon: Copy,
                disabled: modelActions.canEdit
                  ? undefined
                  : {
                      reason: "이 모델을 복제할 권한이 없습니다",
                    },
                onClick: () => modelActions.onClone(model),
              },
            ]
          : [
              {
                id: "edit",
                type: "item",
                title: "모델 고치기",
                icon: Pencil,
                disabled: modelActions.canEdit
                  ? undefined
                  : { reason: "이 모델을 고칠 권한이 없습니다" },
                onClick: () => modelActions.onEdit(model),
              },
              {
                id: "delete",
                type: "item",
                title: "모델 지우기",
                icon: Trash,
                variant: "destructive",
                disabled: modelActions.canEdit
                  ? undefined
                  : {
                      reason: "이 모델을 지울 권한이 없습니다",
                    },
                onClick: () => modelActions.onDelete(model),
              },
            ]
      }
      columnVisibilityKey="modelsColumnVisibility"
      columnOrderKey="modelsColumnOrder"
      data={data}
      pagination={pagination}
      loadingRowCount={Math.min(pagination.state.pageSize, 8)}
      search={{ ...search, placeholder: "모델 찾기" }}
      rowHeight={rowHeight}
      rowHeightControl={{ rowHeight, onRowHeightChange }}
      toolbarActions={toolbarActions}
      onRowClick={onRowClick}
    />
  );
}
