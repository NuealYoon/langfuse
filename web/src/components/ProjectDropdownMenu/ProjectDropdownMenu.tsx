import { DropdownMenu } from "@/src/components/design-system/DropdownMenu/DropdownMenu";
import { createProjectRoute } from "@/src/features/setup/setupRoutes";
import { House, PlusIcon, Settings } from "@langfuse/icons";
import { type Session } from "next-auth";
import { type ComponentProps, useMemo } from "react";

type Project = NonNullable<
  Session["user"]
>["organizations"][number]["projects"][number];

type ProjectDropdownMenuProps = {
  children: ComponentProps<typeof DropdownMenu>["children"];
  organizationId: string;
  canCreateProjects: boolean;
  getProjectPath: (projectId: string) => string;
  /** Ticked in the list; its settings get a link under the list. */
  currentProjectId?: string;
} & (
  | { state: "loading" }
  | {
      state: "loaded";
      projects: Project[];
    }
);

export function ProjectDropdownMenu(props: ProjectDropdownMenuProps) {
  const {
    children,
    organizationId,
    canCreateProjects,
    getProjectPath,
    currentProjectId,
  } = props;
  const projects = props.state === "loaded" ? props.projects : null;

  const items = useMemo<ComponentProps<typeof DropdownMenu>["items"]>(
    () => [
      ...(projects
        ? projects.map((project) => ({
            type: "item" as const,
            id: project.id,
            noCapture: true,
            title: project.name,
            variant: "entity" as const,
            icon: House,
            selected: project.id === currentProjectId,
            href: getProjectPath(project.id),
          }))
        : Array.from({ length: 3 }, (_, index) => ({
            type: "loading" as const,
            id: `loading-${index}`,
          }))),
    ],
    [currentProjectId, getProjectPath, projects],
  );

  const footerItems = useMemo<ComponentProps<typeof DropdownMenu>["items"]>(
    () => [
      ...(currentProjectId
        ? [
            {
              type: "item" as const,
              id: "project-settings",
              title: "프로젝트 설정",
              icon: Settings,
              href: `/project/${currentProjectId}/settings`,
            },
          ]
        : []),
      ...(canCreateProjects
        ? [
            {
              type: "item" as const,
              id: "new-project",
              title: "새 프로젝트",
              icon: PlusIcon,
              href: createProjectRoute(organizationId),
            },
          ]
        : []),
    ],
    [canCreateProjects, currentProjectId, organizationId],
  );

  return (
    <DropdownMenu
      ariaLabel="프로젝트"
      items={items}
      footerItems={footerItems}
      width="wide"
      // Caps the list; settings and New stay pinned below it.
      maxHeight="min(28rem, calc(100dvh - 4rem))"
      search={{ placeholder: "프로젝트 찾기..." }}
      emptyText="찾는 프로젝트가 없습니다."
    >
      {children}
    </DropdownMenu>
  );
}
