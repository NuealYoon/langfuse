import { useCallback, useMemo } from "react";
import { displayBuiltInDashboardText } from "@/src/features/dashboard/lib/builtInDashboardLabels";
import { Copy, Edit, Trash2 } from "@langfuse/icons";

import {
  Table,
  type TableProps,
} from "@/src/components/design-system/table/Table";
import { createBadgeTableColumn } from "@/src/components/design-system/table/columns/createBadgeTableColumn";
import { createDateTableColumn } from "@/src/components/design-system/table/columns/createDateTableColumn";
import { createLinkTableColumn } from "@/src/components/design-system/table/columns/createLinkTableColumn";
import { createTextTableColumn } from "@/src/components/design-system/table/columns/createTextTableColumn";
import { type LangfuseColumnDef } from "@/src/components/table/types";

export type DashboardTableRow = {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  owner: "PROJECT" | "LANGFUSE";
};

export function DashboardTable({
  hasAccess,
  onClone,
  onDelete,
  onEdit,
  projectId,
  ...tableProps
}: Pick<
  TableProps<DashboardTableRow>,
  | "data"
  | "loadingRowCount"
  | "noResultsMessage"
  | "onRowClick"
  | "orderBy"
  | "setOrderBy"
  | "topBorder"
> & {
  hasAccess: boolean;
  onClone: (dashboard: DashboardTableRow) => void;
  onDelete: (dashboard: DashboardTableRow) => void;
  onEdit: (dashboard: DashboardTableRow) => void;
  projectId: string;
}) {
  const columns = useMemo<LangfuseColumnDef<DashboardTableRow>[]>(
    () => [
      createLinkTableColumn<DashboardTableRow>({
        accessorKey: "name",
        header: "이름",
        enableSorting: true,
        size: 200,
        getCell: (name, { row }) => {
          if (!name) return undefined;

          return {
            type: "link",
            props: {
              path: `/project/${projectId}/dashboards/${encodeURIComponent(row.original.id)}`,
              value: displayBuiltInDashboardText(name),
            },
          };
        },
      }),
      createTextTableColumn<DashboardTableRow>({
        accessorKey: "description",
        header: "설명",
        size: 300,
        mapValue: (description) =>
          displayBuiltInDashboardText(description) ?? undefined,
      }),
      createBadgeTableColumn<DashboardTableRow>({
        range: "decorative",
        id: "ownerTag",
        accessorFn: (row) =>
          row.owner === "LANGFUSE" ? "Langfuse" : "프로젝트",
        header: "주인",
        size: 80,
        getBadge: (owner) => ({
          value: owner,
          variant: owner === "Langfuse" ? "teal" : "blue",
        }),
      }),
      createDateTableColumn<DashboardTableRow>({
        accessorKey: "createdAt",
        header: "만든 때",
        enableSorting: true,
        mode: "relative",
        size: 80,
      }),
      createDateTableColumn<DashboardTableRow>({
        accessorKey: "updatedAt",
        header: "고친 때",
        enableSorting: true,
        mode: "relative",
        size: 80,
      }),
    ],
    [projectId],
  );
  const actions = useCallback<
    NonNullable<TableProps<DashboardTableRow>["actions"]>
  >(
    (dashboard) => [
      {
        id: "edit",
        type: "item",
        title: "고치기",
        icon: Edit,
        disabled: hasAccess
          ? undefined
          : { reason: "대시보드를 고칠 권한이 없습니다" },
        onClick: () => onEdit(dashboard),
      },
      {
        id: "clone",
        type: "item",
        title: "복제",
        icon: Copy,
        disabled: hasAccess
          ? undefined
          : { reason: "대시보드를 복제할 권한이 없습니다" },
        onClick: () => onClone(dashboard),
      },
      ...(dashboard.owner === "PROJECT"
        ? [
            { id: "delete-separator", type: "separator" as const },
            {
              id: "delete",
              type: "item" as const,
              title: "지우기",
              icon: Trash2,
              variant: "destructive" as const,
              disabled: hasAccess
                ? undefined
                : {
                    reason: "대시보드를 지울 권한이 없습니다",
                  },
              onClick: () => onDelete(dashboard),
            },
          ]
        : []),
    ],
    [hasAccess, onClone, onDelete, onEdit],
  );

  return (
    <Table
      tableName="dashboards"
      columns={columns}
      actions={actions}
      {...tableProps}
    />
  );
}
