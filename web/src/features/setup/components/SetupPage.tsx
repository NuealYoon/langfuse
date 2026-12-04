import Header from "@/src/components/layouts/header";
import ContainerPage from "@/src/components/layouts/ContainerPage";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/src/components/ui/breadcrumb";
import { Card } from "@/src/components/ui/card";
import { ConnectedNewOrganizationForm } from "@/src/features/organizations/components/ConnectedNewOrganizationForm";
import { NewProjectForm } from "@/src/features/projects/components/NewProjectForm";
import { useQueryProjectOrOrganization } from "@/src/features/projects/hooks";
import { createProjectRoute } from "@/src/features/setup/setupRoutes";
import { cn } from "@/src/utils/tailwind";
import { Check } from "@langfuse/icons";
import { useRouter } from "next/router";

// Manual setup process
// 1. Create Organization: /setup
// 2. Create Project: /organization/:orgId/setup?orgstep=create-project
export function SetupPage() {
  const { organization } = useQueryProjectOrOrganization();
  const router = useRouter();

  // starts at 1 to align with breadcrumb
  const stepInt = organization ? 2 : 1;

  return (
    <ContainerPage
      headerProps={{
        title: "처음 설정",
        help: {
          description:
            "새 조직을 만듭니다. 조직에서 프로젝트와 팀을 관리합니다.",
        },
        ...(stepInt === 1 && {
          breadcrumb: [
            {
              name: "처음 화면",
              href: "/",
            },
          ],
        }),
      }}
    >
      <Breadcrumb className="mb-3">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage
              className={cn(
                stepInt !== 1
                  ? "text-muted-foreground"
                  : "text-foreground font-bold",
              )}
            >
              1. 조직 만들기
              {stepInt > 1 && (
                <Check size="sm" __rawClassName="ml-1 inline-block" />
              )}
            </BreadcrumbPage>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage
              className={cn(
                stepInt !== 2
                  ? "text-muted-foreground"
                  : "text-foreground font-bold",
              )}
            >
              2. 프로젝트 만들기
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Card className="p-3">
        {
          // 1. Create Org
          stepInt === 1 && (
            <div>
              <Header title="새 조직" />
              <p className="text-muted-foreground mb-4 text-sm">
                조직에서 프로젝트와 팀을 관리합니다.
              </p>
              <ConnectedNewOrganizationForm
                onSuccess={async (orgId, sessionRefreshed) => {
                  const projectRoute = createProjectRoute(orgId);
                  await router.push(projectRoute);

                  if (!sessionRefreshed) {
                    // The setup page resolves the new organization from the session.
                    router.reload();
                  }
                }}
              />
            </div>
          )
        }
        {
          // 2. Create Project
          stepInt === 2 && organization && (
            <div>
              <Header title="새 프로젝트" />
              <p className="text-muted-foreground mb-4 text-sm">
                프로젝트는 Trace, 데이터셋, 평가, Prompt를 한데 모읍니다. 환경
                기능으로 환경을 나눌 수 있습니다.
              </p>
              <NewProjectForm
                orgId={organization.id}
                onSuccess={(projectId) =>
                  router.push(`/project/${projectId}/traces`)
                }
              />
            </div>
          )
        }
      </Card>
    </ContainerPage>
  );
}
