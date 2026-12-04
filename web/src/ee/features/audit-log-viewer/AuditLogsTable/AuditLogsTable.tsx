import DiffViewer from "@/src/components/DiffViewer";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { DialogController } from "@/src/components/design-system/DialogController/DialogController";
import { type PaginationBarProps } from "@/src/components/design-system/PaginationBar/PaginationBar";
import { type TableProps } from "@/src/components/design-system/table/Table";
import { createActorTableColumn } from "@/src/components/design-system/table/columns/createActorTableColumn";
import { createBadgeTableColumn } from "@/src/components/design-system/table/columns/createBadgeTableColumn";
import { createButtonTableColumn } from "@/src/components/design-system/table/columns/createButtonTableColumn";
import { createDateTableColumn } from "@/src/components/design-system/table/columns/createDateTableColumn";
import { createIdTableColumn } from "@/src/components/design-system/table/columns/createIdTableColumn";
import { createIOTableColumn } from "@/src/components/design-system/table/columns/createIOTableColumn";
import {
  SettingsTable,
  type SettingsTableToolbarAction,
} from "@/src/components/SettingsTable/SettingsTable";
import {
  resolveRowHeightRendering,
  type RowHeight,
} from "@/src/components/table/data-table-row-height-switch";
import { type LangfuseColumnDef } from "@/src/components/table/types";
import { type RouterOutputs } from "@/src/utils/api";

export type AuditLogRow = RouterOutputs["auditLogs"]["all"]["data"][number];

function formatAuditLogValue(value: string | null) {
  if (value === null) return "(none)";

  try {
    return JSON.stringify(JSON.parse(value), null, 2);
  } catch {
    return value;
  }
}

export function AuditLogsTable({
  tableName,
  data,
  pagination,
  rowHeight,
  onRowHeightChange,
  toolbarActions,
}: {
  tableName: string;
  data: TableProps<AuditLogRow>["data"];
  pagination: PaginationBarProps;
  rowHeight: RowHeight;
  onRowHeightChange: (height: RowHeight) => void;
  toolbarActions?: SettingsTableToolbarAction[];
}) {
  return (
    <DialogController<AuditLogRow>
      renderDialog={({ state }) => (
        <Dialog title="감사 기록의 변경 내용" size="xxl">
          <Dialog.Body>
            <p>
              {state.action} · {state.resourceType} · {state.resourceId}
            </p>
            <DiffViewer
              oldString={formatAuditLogValue(state.before)}
              newString={formatAuditLogValue(state.after)}
              oldLabel="바꾸기 전"
              newLabel="바꾼 뒤"
            />
          </Dialog.Body>
        </Dialog>
      )}
    >
      {({ openDialog }) => {
        const columns: LangfuseColumnDef<AuditLogRow>[] = [
          createDateTableColumn<AuditLogRow>({
            accessorKey: "createdAt",
            header: "시간",
          }),
          createActorTableColumn<AuditLogRow>({
            accessorKey: "actor",
            header: "한 사람",
            variant: "avatar",
            emptyValue: "",
            headerTooltip: {
              description: "Langfuse에서 이 동작을 한 사람입니다.",
            },
          }),
          createBadgeTableColumn<AuditLogRow>({
            accessorKey: "resourceType",
            header: "대상 종류",
          }),
          createIdTableColumn<AuditLogRow>({
            accessorKey: "resourceId",
            header: "대상 ID",
          }),
          createBadgeTableColumn<AuditLogRow>({
            accessorKey: "action",
            header: "동작",
          }),
          createIOTableColumn<AuditLogRow>({
            accessorKey: "before",
            header: "바꾸기 전",
            size: 300,
            getCell: (value) => value || undefined,
            singleLine: resolveRowHeightRendering({ preset: rowHeight })
              .compact,
          }),
          createIOTableColumn<AuditLogRow>({
            accessorKey: "after",
            header: "바꾼 뒤",
            size: 300,
            getCell: (value) => value || undefined,
            singleLine: resolveRowHeightRendering({ preset: rowHeight })
              .compact,
          }),
          createButtonTableColumn<AuditLogRow, AuditLogRow["id"]>({
            accessorFn: (row) => row.id,
            id: "compare",
            header: "비교",
            size: 96,
            enableHiding: false,
            getButton: ({ row }) => ({
              text: "비교",
              disabled: !row.original.before && !row.original.after,
              onClick: () => openDialog(row.original),
            }),
          }),
        ];

        return (
          <SettingsTable
            tableName={tableName}
            columns={columns}
            columnVisibilityKey={`${tableName}ColumnVisibility`}
            columnOrderKey={`${tableName}ColumnOrder`}
            data={data}
            loadingRowCount={Math.min(pagination.state.pageSize, 8)}
            rowHeight={rowHeight}
            pagination={pagination}
            rowHeightControl={{ rowHeight, onRowHeightChange }}
            toolbarActions={toolbarActions}
          />
        );
      }}
    </DialogController>
  );
}
