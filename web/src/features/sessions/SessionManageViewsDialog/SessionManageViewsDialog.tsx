import { type ComponentProps, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import {
  ArrowUp,
  ArrowDown,
  Pencil,
  Pin,
  PinOff,
  Trash2,
} from "@langfuse/icons";
import { type RouterOutputs } from "@/src/utils/api";
import { type DropdownMenu } from "@/src/components/design-system/DropdownMenu/DropdownMenu";
import { IconButton } from "@/src/components/design-system/IconButton/IconButton";
import { Tooltip } from "@/src/components/design-system/Tooltip/Tooltip";
import { createUserTableColumn } from "@/src/components/design-system/table/columns/createUserTableColumn";
import { Tabs } from "@/src/components/design-system/Tabs/Tabs";
import {
  Table,
  type AsyncTableData,
} from "@/src/components/design-system/table/Table";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";

type SessionViewRow = ComponentProps<
  typeof SessionManageViewsList
>["views"][number] & {
  isPinned: boolean;
  showEditActions: boolean;
  onTogglePin: () => void;
  onMoveUp: (() => void) | undefined;
  onMoveDown: (() => void) | undefined;
  onEdit: () => void;
  onDelete: () => void;
  onSetDefaultPin: (() => void) | undefined;
};

const columns: ColumnDef<SessionViewRow>[] = [
  {
    id: "pinned",
    header: "나에게",
    sensitive: true,
    enableResizing: false,
    size: 80,
    cell: ({ row }) => {
      const view = row.original;
      const { isPinned } = view;
      const pinLabel = `${view.name} ${isPinned ? "고정 풀기" : "고정"}`;
      return (
        <Tooltip label={isPinned ? "나에게서 고정 풀기" : "나에게 고정"}>
          {({ getTriggerProps }) => (
            <IconButton
              icon={isPinned ? PinOff : Pin}
              label={pinLabel}
              {...getTriggerProps({
                onClick: view.onTogglePin,
              })}
            />
          )}
        </Tooltip>
      );
    },
  },
  {
    accessorKey: "name",
    header: "이름",
    sensitive: true,
    enableResizing: false,
    cell: ({ row }) => (
      <span className="block truncate" title={row.original.name}>
        {row.original.name}
        {row.original.isPinnedByDefaultForProject && (
          <span className="text-muted-foreground block text-xs">
            기본으로 고정
          </span>
        )}
      </span>
    ),
  },
  createUserTableColumn<SessionViewRow>({
    id: "createdBy",
    accessorFn: (view) => view.createdByUser,
    header: "만든 사람",
    enableResizing: false,
    hideBelowMd: true,
    variant: "avatar",
    emptyValue: "알 수 없는 사용자",
    nullValue: "기본 제공",
    getUser: (user, { row }) => {
      if (row.original.id === "messages") return undefined;
      return { type: "user", user: user ?? {} };
    },
  }),
  {
    id: "actions",
    header: "",
    sensitive: true,
    headerClassName: "text-right",
    cellClassName: "text-right",
    enableResizing: false,
    hideBelowMd: true,
    size: 160,
    cell: ({ row }) => {
      const view = row.original;
      return (
        <div className="flex w-full items-center justify-end gap-2">
          {view.onSetDefaultPin && (
            <Tooltip
              label={
                view.isPinnedByDefaultForProject
                  ? "이 프로젝트의 기본 고정을 풉니다.\n각자 고른 고정은 그대로 둡니다."
                  : "이 프로젝트의 모든 사람에게 기본으로 고정합니다.\n각자 고른 고정은 그대로 둡니다."
              }
            >
              {({ getTriggerProps }) => (
                <IconButton
                  icon={view.isPinnedByDefaultForProject ? PinOff : Pin}
                  label={
                    view.isPinnedByDefaultForProject
                      ? `${view.name} 기본 고정 풀기`
                      : `${view.name} 기본으로 고정`
                  }
                  {...getTriggerProps({ onClick: view.onSetDefaultPin })}
                />
              )}
            </Tooltip>
          )}
          <IconButton
            icon={ArrowUp}
            label={`${view.name} 위로 옮기기`}
            disabled={!view.onMoveUp}
            onClick={view.onMoveUp}
          />
          <IconButton
            icon={ArrowDown}
            label={`${view.name} 아래로 옮기기`}
            disabled={!view.onMoveDown}
            onClick={view.onMoveDown}
          />
          {view.showEditActions && (
            <>
              <IconButton
                icon={Pencil}
                label={`${view.name} 고치기`}
                disabled={!view.canEdit}
                onClick={view.onEdit}
              />
              <IconButton
                icon={Trash2}
                label={`${view.name} 지우기`}
                disabled={!view.canEdit}
                onClick={view.onDelete}
              />
            </>
          )}
        </div>
      );
    },
  },
];

/** The inline action column's actions, as a menu for screens where it is hidden. */
function getViewActions(
  view: SessionViewRow,
): ComponentProps<typeof DropdownMenu>["items"] {
  return [
    ...(view.onSetDefaultPin
      ? [
          {
            type: "item" as const,
            id: "default-pin",
            title: view.isPinnedByDefaultForProject
              ? "기본 고정 풀기"
              : "기본으로 고정",
            icon: view.isPinnedByDefaultForProject ? PinOff : Pin,
            onClick: view.onSetDefaultPin,
          },
        ]
      : []),
    ...(view.onMoveUp
      ? [
          {
            type: "item" as const,
            id: "move-up",
            title: "위로 옮기기",
            icon: ArrowUp,
            onClick: view.onMoveUp,
          },
        ]
      : []),
    ...(view.onMoveDown
      ? [
          {
            type: "item" as const,
            id: "move-down",
            title: "아래로 옮기기",
            icon: ArrowDown,
            onClick: view.onMoveDown,
          },
        ]
      : []),
    ...(view.showEditActions && view.id !== "messages"
      ? [
          {
            type: "item" as const,
            id: "edit",
            title: "고치기",
            icon: Pencil,
            disabled: !view.canEdit
              ? { reason: "만든 사람만 이 보기를 고칠 수 있습니다." }
              : undefined,
            onClick: view.onEdit,
          },
          {
            type: "item" as const,
            id: "delete",
            title: "지우기",
            icon: Trash2,
            variant: "destructive" as const,
            disabled: !view.canEdit
              ? { reason: "만든 사람만 이 보기를 지울 수 있습니다." }
              : undefined,
            onClick: view.onDelete,
          },
        ]
      : []),
  ];
}

function SessionManageViewsList({
  views,
  currentUserId,
  pinnedViewIds,
  canEdit,
  isLoading,
  error,
  onPin,
  onUnpin,
  onEdit,
  onDelete,
  onMove,
  onSetDefaultPin,
}: {
  views: (Pick<
    RouterOutputs["sessionViews"]["list"][number],
    "id" | "name" | "canEdit"
  > &
    Partial<
      Pick<
        RouterOutputs["sessionViews"]["list"][number],
        "createdBy" | "createdByUser" | "isPinnedByDefaultForProject"
      >
    >)[];
  currentUserId: string | undefined;
  pinnedViewIds: string[];
  canEdit: boolean;
  isLoading: boolean;
  error: string | undefined;
  onPin: (id: string) => void;
  onUnpin: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, direction: "up" | "down") => void;
  onSetDefaultPin?: (id: string, isPinnedByDefaultForProject: boolean) => void;
}) {
  const [tab, setTab] = useState("all");
  const reorderableViews = views.filter(
    (view) => view.id !== "messages" && pinnedViewIds.includes(view.id),
  );

  const filteredViews = views
    .filter((view) => {
      if (tab === "all") return true;
      if (view.id === "messages" || !currentUserId) return false;
      if (tab === "mine") return view.createdBy === currentUserId;
      return view.createdBy !== currentUserId;
    })
    .sort(
      (left, right) =>
        Number(pinnedViewIds.includes(right.id)) -
        Number(pinnedViewIds.includes(left.id)),
    );
  const data = ((): AsyncTableData<SessionViewRow[]> => {
    if (isLoading) return { status: "loading" };
    if (error) return { status: "error", error };
    return {
      status: "success",
      data: filteredViews.map((view) => {
        const isPinned = pinnedViewIds.includes(view.id);
        const index = reorderableViews.findIndex(
          (candidate) => candidate.id === view.id,
        );
        return {
          ...view,
          isPinned,
          showEditActions: canEdit || view.id === "messages",
          onTogglePin: () => (isPinned ? onUnpin(view.id) : onPin(view.id)),
          onMoveUp: index > 0 ? () => onMove(view.id, "up") : undefined,
          onMoveDown:
            index >= 0 && index < reorderableViews.length - 1
              ? () => onMove(view.id, "down")
              : undefined,
          onEdit: () => onEdit(view.id),
          onDelete: () => onDelete(view.id),
          onSetDefaultPin:
            view.id !== "messages" && onSetDefaultPin
              ? () =>
                  onSetDefaultPin(view.id, !view.isPinnedByDefaultForProject)
              : undefined,
        };
      }),
    };
  })();
  const noResultsMessage = (() => {
    if (tab === "mine") return "아직 만든 보기가 없습니다.";
    if (tab === "others") return "아직 다른 사람이 만든 보기가 없습니다.";
    return "아직 저장한 보기가 없습니다.";
  })();
  return (
    <div className="flex min-h-[min(24rem,50dvh)] flex-col gap-2">
      <Tabs value={tab} onValueChange={setTab}>
        <Tabs.List variant="inset" size="md">
          <Tabs.Trigger value="all" label="모든 보기" />
          <Tabs.Trigger value="mine" label="내 보기" />
          <Tabs.Trigger value="others" label="다른 사람의 보기" />
        </Tabs.List>
      </Tabs>
      <div className="overflow-hidden rounded-md border">
        <Table
          tableName="Session views"
          data={data}
          noResultsMessage={noResultsMessage}
          columns={columns}
          actions={getViewActions}
          actionsVisibility="belowMd"
          topBorder={false}
        />
      </div>
    </div>
  );
}

export function SessionManageViewsDialog({
  views,
  currentUserId,
  canEdit,
  isLoading,
  error,
  pinnedViewIds,
  onReorder,
  onPin,
  onUnpin,
  onEditView,
  onDeleteView,
  onSetDefaultPin,
}: {
  views: ComponentProps<typeof SessionManageViewsList>["views"];
  currentUserId: string | undefined;
  canEdit: boolean;
  isLoading: boolean;
  error: string | undefined;
  pinnedViewIds: string[];
  onReorder: (ids: string[]) => void;
  onPin: (id: string) => void;
  onUnpin: (id: string) => void;
  onEditView: (id: string) => void;
  onDeleteView: (id: string) => void;
  onSetDefaultPin?: (id: string, isPinnedByDefaultForProject: boolean) => void;
}) {
  const customViews = [...views].sort((left, right) => {
    const leftIndex = pinnedViewIds.indexOf(left.id);
    const rightIndex = pinnedViewIds.indexOf(right.id);
    return (
      (leftIndex < 0 ? Infinity : leftIndex) -
      (rightIndex < 0 ? Infinity : rightIndex)
    );
  });
  return (
    <Dialog title="보기 관리" closeLabel="끝" size="lg">
      <Dialog.Body>
        <SessionManageViewsList
          currentUserId={currentUserId}
          views={[
            { id: "messages", name: "메시지", canEdit: false },
            ...customViews,
          ]}
          pinnedViewIds={pinnedViewIds}
          canEdit={canEdit}
          isLoading={isLoading}
          error={error}
          onPin={onPin}
          onUnpin={onUnpin}
          onSetDefaultPin={onSetDefaultPin}
          onMove={(id, direction) => {
            const ids = customViews
              .filter((view) => pinnedViewIds.includes(view.id))
              .map((view) => view.id);
            const index = ids.indexOf(id);
            const target = direction === "up" ? index - 1 : index + 1;
            if (index < 0 || target < 0 || target >= ids.length) return;
            ids.splice(index, 1);
            ids.splice(target, 0, id);
            let customIndex = 0;
            onReorder(
              pinnedViewIds.map((viewId) =>
                ids.includes(viewId) ? ids[customIndex++]! : viewId,
              ),
            );
          }}
          onEdit={(id) => {
            const view = customViews.find((view) => view.id === id);
            if (!view || !canEdit || !view.canEdit) return;
            onEditView(id);
          }}
          onDelete={(id) => {
            const view = customViews.find((view) => view.id === id);
            if (!view || !canEdit || !view.canEdit) return;
            onDeleteView(id);
          }}
        />
      </Dialog.Body>
    </Dialog>
  );
}
