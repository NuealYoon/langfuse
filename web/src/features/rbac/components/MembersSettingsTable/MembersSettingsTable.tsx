/* eslint-disable react/no-unstable-nested-components */
import { useCallback, useMemo } from "react";
import { Trash } from "@langfuse/icons";
import { type Role } from "@langfuse/shared";
import { systemRoleAccessRights } from "@langfuse/shared/rbac";

import { type TableProps } from "@/src/components/design-system/table/Table";
import { type PaginationBarProps } from "@/src/components/design-system/PaginationBar/PaginationBar";
import {
  SettingsTable,
  type SettingsTableProps,
} from "@/src/components/SettingsTable/SettingsTable";
import { createDateTableColumn } from "@/src/components/design-system/table/columns/createDateTableColumn";
import { createBadgeListTableColumn } from "@/src/components/design-system/table/columns/createBadgeListTableColumn";
import { createTextTableColumn } from "@/src/components/design-system/table/columns/createTextTableColumn";
import { createUserTableColumn } from "@/src/components/design-system/table/columns/createUserTableColumn";
import { type LangfuseColumnDef } from "@/src/components/table/types";
import { RoleSelect } from "@/src/features/rbac/components/RoleSelect";
import { orderedRoles } from "@/src/features/rbac/constants/orderedRoles";
import type { FeaturePreviewFlag } from "@/src/features/feature-flags/available-flags";
import { UserFeaturePreviewsControl } from "@/src/features/feature-flags/components/UserFeaturePreviewsControl";
import type { RouterOutput } from "@/src/utils/types";
import { HoverCard } from "@/src/components/design-system/HoverCard/HoverCard";
import { Tooltip } from "@/src/components/design-system/Tooltip/Tooltip";
import Link from "next/link";
import { Popover, PopoverTrigger } from "@/src/components/ui/popover";
import { Button } from "@/src/components/ui/button";

const formatRoleLabel = (role: Role) => systemRoleAccessRights[role].name;

const allRoles = Object.keys(orderedRoles) as Role[];

const allProjectRoles = allRoles.filter((role) => role !== "AI_GATEWAY");

const ownerLockedLabel = "소유자 권한이 필요합니다";

const roleFilterOptions = allRoles
  .toSorted((a, b) => orderedRoles[b] - orderedRoles[a])
  .map((role) => ({ value: role, label: formatRoleLabel(role) }));

export type MembersSettingsTableRow = {
  user: { image: string | null; name: string | null };
  email: string | null;
  providers: string[];
  createdAt: Date;
  orgRole: Role;
  projectRole?: Role;
  featurePreviews: Record<FeaturePreviewFlag, boolean> | null;
  featurePreviewManagement:
    | RouterOutput["members"]["allFromOrg"]["memberships"][number]["featurePreviewManagement"]
    | null;
  meta: { userId: string; orgMembershipId: string };
};

type MembersSettingsTableProps = Pick<
  TableProps<MembersSettingsTableRow>,
  "data" | "loadingRowCount"
> & {
  orgId: string;
  project?: { id: string; name: string };
  currentUserId?: string;
  hasOrgCudAccess: boolean;
  hasProjectCudAccess: boolean;
  canManageOrgOwnership: boolean;
  canManageProjectOwnership: boolean;
  isAiGatewayEnabled: boolean;
  projectRolesEntitlement: boolean;
  showFeaturePreviews: boolean;
  updatingOrgRoleMembershipIds: ReadonlySet<string>;
  updatingProjectRoleMembershipIds: ReadonlySet<string>;
  onDelete: (member: MembersSettingsTableRow) => void;
  onUpdateOrgRole: (member: MembersSettingsTableRow, role: Role) => void;
  onUpdateProjectRole: (member: MembersSettingsTableRow, role: Role) => void;
  search: {
    value: string;
    onChange: (value: string) => void;
  };
  roleFilter: {
    value: Role[];
    onChange: (roles: Role[]) => void;
  };
  toolbarActions: SettingsTableProps<MembersSettingsTableRow>["toolbarActions"];
  pagination: PaginationBarProps;
};

export function MembersSettingsTable({
  orgId,
  project,
  currentUserId,
  hasOrgCudAccess,
  hasProjectCudAccess,
  canManageOrgOwnership,
  canManageProjectOwnership,
  isAiGatewayEnabled,
  projectRolesEntitlement,
  showFeaturePreviews,
  updatingOrgRoleMembershipIds,
  updatingProjectRoleMembershipIds,
  onDelete,
  onUpdateOrgRole,
  onUpdateProjectRole,
  search,
  roleFilter,
  toolbarActions,
  pagination,
  ...tableProps
}: MembersSettingsTableProps) {
  const columns = useMemo<LangfuseColumnDef<MembersSettingsTableRow>[]>(
    () => [
      createUserTableColumn<MembersSettingsTableRow>({
        accessorKey: "user",
        header: "이름",
        variant: "avatar",
      }),
      createTextTableColumn<MembersSettingsTableRow>({
        accessorKey: "email",
        header: "이메일",
        nullValue: "-",
      }),
      createBadgeListTableColumn<MembersSettingsTableRow>({
        accessorKey: "providers",
        header: "SSO 제공 업체",
        enableHiding: true,
      }),
      {
        accessorKey: "orgRole",
        header: "조직 역할",
        headerTooltip: {
          description:
            "이 사용자가 조직과 그 프로젝트에서 갖는 기본 역할입니다.",
          href: "https://langfuse.com/docs/administration/rbac",
        },
        size: 160,
        cell: ({ row }) => {
          const isOwnerLocked =
            row.original.orgRole === "OWNER" && !canManageOrgOwnership;
          const select = (
            <RoleSelect
              roles={allRoles.filter(
                (role) => isAiGatewayEnabled || role !== "AI_GATEWAY",
              )}
              canManageOwnership={canManageOrgOwnership}
              value={row.original.orgRole}
              size="compact"
              disabled={
                !hasOrgCudAccess ||
                Boolean(project) ||
                isOwnerLocked ||
                updatingOrgRoleMembershipIds.has(
                  row.original.meta.orgMembershipId,
                )
              }
              onValueChange={(role) => onUpdateOrgRole(row.original, role)}
            />
          );

          if (!project && hasOrgCudAccess && isOwnerLocked) {
            return (
              <Tooltip label={ownerLockedLabel}>
                {({ getTriggerProps }) => (
                  <span className="inline-flex" {...getTriggerProps()}>
                    {select}
                  </span>
                )}
              </Tooltip>
            );
          }

          if (!project || !hasOrgCudAccess) return select;

          return (
            <HoverCard
              openDelay={0}
              closeDelay={0}
              placement="right"
              content={
                <div className="w-64 p-3">
                  <p className="text-xs">
                    조직 역할은{" "}
                    <Link
                      href={`/organization/${orgId}/settings/members`}
                      className="underline"
                    >
                      조직 설정
                    </Link>
                    에서 고칠 수 있습니다.
                  </p>
                </div>
              }
            >
              {({ getTriggerProps }) => (
                <span className="inline-flex" {...getTriggerProps()}>
                  {select}
                </span>
              )}
            </HoverCard>
          );
        },
      },
      ...(project
        ? ([
            {
              accessorKey: "projectRole",
              header: "프로젝트 역할",
              headerTooltip: {
                description:
                  "이 프로젝트에서는 기본 조직 역할 대신 이 역할을 씁니다.",
                href: "https://langfuse.com/docs/administration/rbac",
              },
              size: 160,
              cell: ({ row }) => {
                if (!projectRolesEntitlement) return "요금제에 없음";
                const hasRoleAccess = hasOrgCudAccess || hasProjectCudAccess;
                const isOwnerLocked =
                  (row.original.projectRole === "OWNER" &&
                    !canManageProjectOwnership) ||
                  (row.original.orgRole === "OWNER" && !canManageOrgOwnership);
                const select = (
                  <RoleSelect
                    roles={allProjectRoles}
                    canManageOwnership={canManageProjectOwnership}
                    value={row.original.projectRole ?? "NONE"}
                    isProjectRole
                    size="compact"
                    disabled={
                      !hasRoleAccess ||
                      isOwnerLocked ||
                      updatingProjectRoleMembershipIds.has(
                        row.original.meta.orgMembershipId,
                      )
                    }
                    onValueChange={(role) =>
                      onUpdateProjectRole(row.original, role)
                    }
                  />
                );
                if (!hasRoleAccess || !isOwnerLocked) return select;
                return (
                  <Tooltip label={ownerLockedLabel}>
                    {({ getTriggerProps }) => (
                      <span className="inline-flex" {...getTriggerProps()}>
                        {select}
                      </span>
                    )}
                  </Tooltip>
                );
              },
            },
          ] satisfies LangfuseColumnDef<MembersSettingsTableRow>[])
        : []),
      ...(showFeaturePreviews
        ? ([
            {
              accessorKey: "featurePreviews",
              header: "미리 써 보기",
              enableHiding: true,
              size: 140,
              cell: ({ row }) => {
                const { featurePreviews, featurePreviewManagement, meta } =
                  row.original;
                if (!featurePreviews || !featurePreviewManagement) return null;
                return (
                  <Popover>
                    <UserFeaturePreviewsControl
                      orgId={orgId}
                      userId={meta.userId}
                      featurePreviews={featurePreviews}
                      management={featurePreviewManagement}
                    >
                      {({ enabledCount, totalCount, content }) => (
                        <>
                          <PopoverTrigger asChild>
                            <Button variant="outline" size="sm">
                              {enabledCount}/{totalCount} enabled
                            </Button>
                          </PopoverTrigger>
                          {content}
                        </>
                      )}
                    </UserFeaturePreviewsControl>
                  </Popover>
                );
              },
            },
          ] satisfies LangfuseColumnDef<MembersSettingsTableRow>[])
        : []),
      createDateTableColumn<MembersSettingsTableRow>({
        accessorKey: "createdAt",
        header: "들어온 시간",
        enableHiding: true,
        defaultHidden: true,
        mode: "relative",
      }),
    ],
    [
      canManageOrgOwnership,
      canManageProjectOwnership,
      hasOrgCudAccess,
      hasProjectCudAccess,
      isAiGatewayEnabled,
      onUpdateOrgRole,
      onUpdateProjectRole,
      orgId,
      project,
      projectRolesEntitlement,
      showFeaturePreviews,
      updatingOrgRoleMembershipIds,
      updatingProjectRoleMembershipIds,
    ],
  );
  const actions = useCallback<
    NonNullable<TableProps<MembersSettingsTableRow>["actions"]>
  >(
    (member) => [
      {
        id: "delete",
        type: "item",
        title:
          member.meta.userId === currentUserId
            ? "조직에서 나가기"
            : "구성원 빼기",
        icon: Trash,
        variant: "destructive",
        disabled:
          hasOrgCudAccess || member.meta.userId === currentUserId
            ? undefined
            : { reason: "이 구성원을 뺄 권한이 없습니다" },
        onClick: () => onDelete(member),
      },
    ],
    [currentUserId, hasOrgCudAccess, onDelete],
  );

  return (
    <SettingsTable
      tableName={project ? "프로젝트 구성원" : "조직 구성원"}
      columns={columns}
      actions={actions}
      columnVisibilityKey={
        project
          ? "membersColumnVisibilityProject"
          : "membersColumnVisibilityOrg"
      }
      columnOrderKey={
        project ? "membersColumnOrderProject" : "membersColumnOrderOrg"
      }
      search={{
        value: search.value,
        placeholder: "이름이나 이메일 찾기",
        onChange: search.onChange,
      }}
      filters={[
        {
          id: "roles",
          label: project ? "프로젝트 역할" : "역할",
          placeholder: "모든 역할",
          options: roleFilterOptions,
          value: roleFilter.value,
          onChange: (values) =>
            roleFilter.onChange(
              roleFilterOptions
                .map((option) => option.value)
                .filter((role) => values.includes(role)),
            ),
        },
      ]}
      toolbarActions={toolbarActions}
      pagination={pagination}
      {...tableProps}
    />
  );
}
