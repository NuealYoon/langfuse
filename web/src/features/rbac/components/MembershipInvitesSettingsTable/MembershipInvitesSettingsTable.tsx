import { useCallback, useMemo } from "react";
import { Trash } from "@langfuse/icons";
import { type Role } from "@langfuse/shared";

import { type PaginationBarProps } from "@/src/components/design-system/PaginationBar/PaginationBar";
import { type TableProps } from "@/src/components/design-system/table/Table";
import { SettingsTable } from "@/src/components/SettingsTable/SettingsTable";
import { createDateTableColumn } from "@/src/components/design-system/table/columns/createDateTableColumn";
import { createBadgeTableColumn } from "@/src/components/design-system/table/columns/createBadgeTableColumn";
import { createTextTableColumn } from "@/src/components/design-system/table/columns/createTextTableColumn";
import { createUserTableColumn } from "@/src/components/design-system/table/columns/createUserTableColumn";
import { type LangfuseColumnDef } from "@/src/components/table/types";

export type MembershipInvitesSettingsTableRow = {
  email: string;
  createdAt: Date;
  orgRole: Role;
  projectRole?: Role;
  invitedByUser: { name: string | null; image: string | null } | null;
  inviteId: string;
};

export function MembershipInvitesSettingsTable({
  showProjectRole,
  hasCudAccess,
  onDelete,
  pagination,
  ...tableProps
}: Pick<
  TableProps<MembershipInvitesSettingsTableRow>,
  "data" | "loadingRowCount"
> & {
  showProjectRole: boolean;
  hasCudAccess: boolean;
  onDelete: (invite: MembershipInvitesSettingsTableRow) => void;
  pagination: PaginationBarProps;
}) {
  const columns = useMemo<
    LangfuseColumnDef<MembershipInvitesSettingsTableRow>[]
  >(
    () => [
      createTextTableColumn<MembershipInvitesSettingsTableRow>({
        accessorKey: "email",
        header: "이메일",
      }),
      createBadgeTableColumn<MembershipInvitesSettingsTableRow>({
        accessorKey: "orgRole",
        header: "조직 역할",
      }),
      ...(showProjectRole
        ? [
            createBadgeTableColumn<MembershipInvitesSettingsTableRow>({
              accessorKey: "projectRole",
              header: "프로젝트 역할",
              nullValue: "-",
            }),
          ]
        : []),
      createUserTableColumn<MembershipInvitesSettingsTableRow>({
        accessorKey: "invitedByUser",
        header: "초대한 사람",
        variant: "avatar",
        nullValue: "-",
      }),
      createDateTableColumn<MembershipInvitesSettingsTableRow>({
        accessorKey: "createdAt",
        header: "초대한 시간",
        mode: "relative",
      }),
    ],
    [showProjectRole],
  );
  const actions = useCallback<
    NonNullable<TableProps<MembershipInvitesSettingsTableRow>["actions"]>
  >(
    (invite) => [
      {
        id: "delete",
        type: "item",
        title: "초대 취소",
        icon: Trash,
        variant: "destructive",
        disabled: hasCudAccess
          ? undefined
          : { reason: "이 초대를 취소할 권한이 없습니다" },
        onClick: () => onDelete(invite),
      },
    ],
    [hasCudAccess, onDelete],
  );

  return (
    <SettingsTable
      tableName="구성원 초대"
      columns={columns}
      actions={actions}
      pagination={pagination}
      {...tableProps}
    />
  );
}
