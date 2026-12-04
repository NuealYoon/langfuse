import { Tabs } from "@/src/components/design-system/Tabs/Tabs";
import { TabBar } from "@/src/components/design-system/TabBar/TabBar";
import { Copy, Pin, PinOff, Pencil, Save, Trash2 } from "@langfuse/icons";
import { type RouterOutputs } from "@/src/utils/api";

export function SessionViewTabs({
  value,
  hasUnsavedView,
  isMessagesPinned,
  savedViews,
  onManageViews,
  onUnpin,
  onRemoveUnsaved,
  onSaveUnsaved,
  onEditUnsaved,
  onValueChange,
  onCreate,
  canManageViews,
  onViewAction,
  onSetDefaultPin,
}: {
  value: string;
  hasUnsavedView: boolean;
  isMessagesPinned: boolean;
  savedViews: (Pick<
    RouterOutputs["sessionViews"]["list"][number],
    "id" | "name" | "canEdit"
  > &
    Partial<
      Pick<
        RouterOutputs["sessionViews"]["list"][number],
        "isPinnedByDefaultForProject"
      >
    >)[];
  onManageViews: () => void;
  onUnpin: (id: string) => void;
  onRemoveUnsaved: () => void;
  onSaveUnsaved?: () => void;
  onEditUnsaved: () => void;
  onValueChange: (value: string) => void;
  onCreate: () => void;
  canManageViews: boolean;
  onSetDefaultPin?: (id: string, isPinnedByDefaultForProject: boolean) => void;
  onViewAction: (id: string, action: "edit" | "delete" | "duplicate") => void;
}) {
  return (
    <Tabs value={value} onValueChange={onValueChange}>
      <TabBar
        label="Session 보기"
        tabs={[
          ...(isMessagesPinned
            ? [
                {
                  value: "messages",
                  label: "메시지",
                  menu: {
                    label: "메시지 설정",
                    items: [
                      {
                        type: "item" as const,
                        id: "unpin",
                        title: "고정 풀기",
                        icon: PinOff,
                        onClick: () => onUnpin("messages"),
                      },
                      ...(canManageViews
                        ? [
                            {
                              type: "item" as const,
                              id: "duplicate",
                              title: "복제",
                              icon: Copy,
                              onClick: () =>
                                onViewAction("messages", "duplicate"),
                            },
                          ]
                        : []),
                    ],
                  },
                },
              ]
            : []),
          ...savedViews.map((view) => ({
            value: view.id,
            label: view.name,
            noCapture: true,
            menu: {
              label: `${view.name} 설정`,
              items: [
                {
                  type: "item" as const,
                  id: "unpin",
                  title: "고정 풀기",
                  icon: PinOff,
                  onClick: () => onUnpin(view.id),
                },
                ...(onSetDefaultPin
                  ? [
                      {
                        type: "item" as const,
                        id: "set-default-pin",
                        title: view.isPinnedByDefaultForProject
                          ? "기본 고정 풀기"
                          : "기본으로 고정",
                        icon: view.isPinnedByDefaultForProject ? PinOff : Pin,
                        onClick: () =>
                          onSetDefaultPin(
                            view.id,
                            !view.isPinnedByDefaultForProject,
                          ),
                      },
                    ]
                  : []),
                ...(canManageViews
                  ? [
                      {
                        type: "item" as const,
                        id: "edit",
                        title: "고치기",
                        disabled: !view.canEdit
                          ? {
                              reason: "만든 사람만 이 보기를 고칠 수 있습니다.",
                            }
                          : undefined,
                        icon: Pencil,
                        onClick: () => onViewAction(view.id, "edit"),
                      },
                      {
                        type: "item" as const,
                        id: "duplicate",
                        title: "복제",
                        icon: Copy,
                        onClick: () => onViewAction(view.id, "duplicate"),
                      },
                      {
                        type: "item" as const,
                        id: "delete",
                        title: "지우기",
                        disabled: !view.canEdit
                          ? {
                              reason: "만든 사람만 이 보기를 지울 수 있습니다.",
                            }
                          : undefined,
                        icon: Trash2,
                        variant: "destructive" as const,
                        onClick: () => onViewAction(view.id, "delete"),
                      },
                    ]
                  : []),
              ],
            },
          })),
          ...(hasUnsavedView
            ? [
                {
                  value: "unsaved",
                  label: "저장하지 않은 보기",
                  menu: {
                    label: "저장하지 않은 보기 설정",
                    items: [
                      ...(canManageViews && onSaveUnsaved
                        ? [
                            {
                              type: "item" as const,
                              id: "save",
                              title: "저장",
                              icon: Save,
                              onClick: onSaveUnsaved,
                            },
                          ]
                        : []),
                      {
                        type: "item" as const,
                        id: "edit",
                        title: "고치기",
                        icon: Pencil,
                        onClick: onEditUnsaved,
                      },
                      {
                        type: "item" as const,
                        id: "discard",
                        title: "버리기",
                        icon: Trash2,
                        variant: "destructive" as const,
                        onClick: onRemoveUnsaved,
                      },
                    ],
                  },
                },
              ]
            : []),
        ]}
        createAction={{ label: "보기 직접 만들기", onClick: onCreate }}
        manageAction={{ label: "보기 관리", onClick: onManageViews }}
      />
    </Tabs>
  );
}
