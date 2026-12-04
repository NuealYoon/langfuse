import { useState } from "react";
import { useRouter } from "next/router";
import { api } from "@/src/utils/api";
import Page from "@/src/components/layouts/Page";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { Label } from "@/src/components/ui/label";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";

export default function NewDashboardPage() {
  const router = useRouter();
  const { projectId } = router.query as { projectId: string };

  // State for new dashboard
  const [dashboardName, setDashboardName] = useState("새 대시보드");
  const [dashboardDescription, setDashboardDescription] = useState("");

  // Check project access
  const hasCUDAccess = useHasProjectAccess({
    projectId,
    scope: "dashboards:CUD",
  });

  // Mutation for creating a new dashboard
  const createDashboard = api.dashboard.createDashboard.useMutation({
    onSuccess: (data) => {
      showSuccessToast({
        operation: "dashboard.create",
        title: "대시보드를 만들었습니다",
        description: "새 대시보드를 만들어 저장했습니다",
      });
      // Navigate to the newly created dashboard
      router.push(`/project/${projectId}/dashboards/${data.id}`);
    },
    onError: (error) => {
      showErrorToast(
        "대시보드를 만들지 못했습니다",
        error.message,
        classifyTrpcToastError(error, "dashboard.create"),
      );
    },
  });

  // Handle form submission
  const handleCreateDashboard = () => {
    if (dashboardName.trim()) {
      createDashboard.mutate({
        projectId,
        name: dashboardName,
        description: dashboardDescription,
      });
    } else {
      showErrorToast("입력을 확인하세요", "대시보드 이름을 넣으세요", {
        operation: "dashboard.create",
        errorOrigin: "frontend",
        errorCategory: "user_input",
      });
    }
  };

  return (
    <Page
      withPadding
      headerProps={{
        title: "대시보드 새로 만들기",
        help: {
          description: "프로젝트에 새 대시보드를 만듭니다",
        },
        actionButtonsRight: (
          <>
            <Button
              variant="outline"
              onClick={() => router.push(`/project/${projectId}/dashboards`)}
            >
              취소
            </Button>
            <Button
              onClick={handleCreateDashboard}
              disabled={
                !dashboardName.trim() ||
                createDashboard.isPending ||
                !hasCUDAccess
              }
              loading={createDashboard.isPending}
            >
              만들기
            </Button>
          </>
        ),
      }}
    >
      <div className="mx-auto my-8 max-w-xl space-y-6">
        <div className="space-y-2">
          <Label htmlFor="dashboard-name">대시보드 이름</Label>
          <Input
            id="dashboard-name"
            value={dashboardName}
            onChange={(e) => {
              setDashboardName(e.target.value);
            }}
            placeholder="대시보드 이름을 넣으세요"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="dashboard-description">설명</Label>
          <Textarea
            id="dashboard-description"
            value={dashboardDescription}
            onChange={(e) => {
              setDashboardDescription(e.target.value);
            }}
            placeholder="이 대시보드를 어디에 쓰는지 적으세요. 안 적어도 되지만 적으면 좋습니다."
            rows={4}
          />
        </div>

        <div className="text-muted-foreground text-sm">
          <p>대시보드를 만든 뒤에 위젯을 추가해 자료를 볼 수 있습니다.</p>
        </div>
      </div>
    </Page>
  );
}
