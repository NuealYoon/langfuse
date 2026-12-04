import Header from "@/src/components/layouts/header";
import { Alert } from "@/src/components/design-system/Alert/Alert";
import { ConnectedAuditLogsTable } from "@/src/ee/features/audit-log-viewer/AuditLogsTable/ConnectedAuditLogsTable";
import { useHasEntitlement } from "@/src/features/entitlements/hooks";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";

export function AuditLogsSettingsPage(props: { projectId: string }) {
  const hasAccess = useHasProjectAccess({
    projectId: props.projectId,
    scope: "projectAuditLogs:read",
  });
  const hasEntitlement = useHasEntitlement("audit-logs");

  const body = (() => {
    if (!hasEntitlement) {
      return (
        <p className="text-muted-foreground text-sm">
          감사 기록은 Enterprise 기능입니다. 프로젝트의 모든 변경을 기록하려면
          요금제를 올리세요.
        </p>
      );
    }
    if (!hasAccess) {
      return (
        <Alert>
          <Alert.Title>볼 권한이 없습니다</Alert.Title>
          <Alert.Description>
            프로젝트 관리자에게 권한을 요청하세요.
          </Alert.Description>
        </Alert>
      );
    }
    return (
      <ConnectedAuditLogsTable scope="project" projectId={props.projectId} />
    );
  })();

  return (
    <>
      <Header title="감사 기록" />
      <p className="text-muted-foreground mb-2 text-sm">
        누가 언제 프로젝트의 무엇을 바꿨는지 봅니다. 설정과 데이터가 바뀐 기록을
        볼 수 있습니다. 더 자세하거나 걸러 낸 감사 기록이 필요하면 Langfuse 팀에
        연락하세요.
      </p>
      {body}
    </>
  );
}
