import { useCallback, useMemo } from "react";
import { Pencil, Plus, Trash2 } from "@langfuse/icons";

import {
  SettingsTable,
  type SettingsTableProps,
} from "@/src/components/SettingsTable/SettingsTable";
import { type TableProps } from "@/src/components/design-system/table/Table";
import { createStatusTableColumn } from "@/src/components/design-system/table/columns/createStatusTableColumn";
import { createTextTableColumn } from "@/src/components/design-system/table/columns/createTextTableColumn";
import { type LangfuseColumnDef } from "@/src/components/table/types";
import { type RouterOutputs } from "@/src/utils/api";

export type WebCalloutEndpoint = RouterOutputs["webCallouts"]["all"][number];

export function WebCalloutSettingsTable({
  createAction,
  onEdit,
  onDelete,
  ...tableProps
}: Pick<TableProps<WebCalloutEndpoint>, "data" | "noResultsMessage"> & {
  createAction: { disabledReason?: string; onClick: () => void };
  onEdit: (endpoint: WebCalloutEndpoint) => void;
  onDelete: (endpoint: WebCalloutEndpoint) => void;
}) {
  const columns = useMemo<LangfuseColumnDef<WebCalloutEndpoint>[]>(
    () => [
      createTextTableColumn<WebCalloutEndpoint>({
        accessorKey: "name",
        header: "이름",
      }),
      createTextTableColumn<WebCalloutEndpoint>({
        accessorKey: "url",
        header: "엔드포인트",
        size: 576,
      }),
      createTextTableColumn<WebCalloutEndpoint>({
        accessorKey: "toastMessage",
        header: "알림 글",
      }),
      createTextTableColumn<WebCalloutEndpoint, string[]>({
        accessorKey: "requestHeaderKeys",
        header: "헤더",
        mapValue: (headers) => (headers?.length ? headers.join(", ") : "없음"),
      }),
      createStatusTableColumn<WebCalloutEndpoint, boolean>({
        accessorKey: "enabled",
        header: "상태",
        getStatus: (enabled) => (enabled ? "active" : "disabled"),
      }),
    ],
    [],
  );

  const actions = useCallback<
    NonNullable<TableProps<WebCalloutEndpoint>["actions"]>
  >(
    (endpoint) => [
      {
        id: "edit",
        type: "item",
        title: "엔드포인트 고치기",
        icon: Pencil,
        onClick: () => onEdit(endpoint),
      },
      {
        id: "delete",
        type: "item",
        title: "엔드포인트 지우기",
        icon: Trash2,
        variant: "destructive",
        onClick: () => onDelete(endpoint),
      },
    ],
    [onEdit, onDelete],
  );

  const toolbarActions: SettingsTableProps<WebCalloutEndpoint>["toolbarActions"] =
    [
      {
        id: "add-endpoint",
        label: "엔드포인트 추가",
        variant: "secondary",
        icon: <Plus size="base" aria-hidden="true" />,
        disabled: Boolean(createAction.disabledReason),
        title: createAction.disabledReason,
        onClick: createAction.onClick,
      },
    ];

  return (
    <SettingsTable
      tableName="외부 호출 엔드포인트"
      columns={columns}
      actions={actions}
      toolbarActions={toolbarActions}
      {...tableProps}
    />
  );
}
