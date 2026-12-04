import Header from "@/src/components/layouts/header";
import { Alert } from "@/src/components/design-system/Alert/Alert";
import { AccessLoggingSwitch } from "@/src/ee/features/access-audit-log/components/AccessLoggingSwitch";
import { useShowAccessLoggingSetting } from "@/src/ee/features/access-audit-log/hooks/useShowAccessLoggingSetting";
import { ConnectedAuditLogsTable } from "@/src/ee/features/audit-log-viewer/AuditLogsTable/ConnectedAuditLogsTable";
import { useHasEntitlement } from "@/src/features/entitlements/hooks";
import { useHasOrganizationAccess } from "@/src/features/rbac/utils/checkOrganizationAccess";

export function OrgAuditLogsSettingsPage(props: { orgId: string }) {
  const hasAccess = useHasOrganizationAccess({
    organizationId: props.orgId,
    scope: "orgAuditLogs:read",
  });
  const hasEntitlement = useHasEntitlement("audit-logs");
  const showAccessLogging = useShowAccessLoggingSetting();

  const body = (() => {
    if (!hasEntitlement) {
      return (
        <p className="text-muted-foreground text-sm">
          감사 기록은 Enterprise 기능입니다. 조직의 모든 변경을 기록하려면
          요금제를 올리세요.
        </p>
      );
    }
    if (!hasAccess) {
      return (
        <Alert>
          <Alert.Title>볼 권한이 없습니다</Alert.Title>
          <Alert.Description>
            조직 관리자에게 권한을 요청하세요.
          </Alert.Description>
        </Alert>
      );
    }
    return <ConnectedAuditLogsTable scope="organization" orgId={props.orgId} />;
  })();

  return (
    <div className="flex flex-col gap-6">
      {showAccessLogging && (
        <div>
          <Header title="접속 기록 남기기" internal />
          <AccessLoggingSwitch orgId={props.orgId} />
        </div>
      )}
      <div>
        <Header title="조직 감사 기록" />
        <p className="text-muted-foreground mb-2 text-sm">
          누가 언제 조직의 무엇을 바꿨는지 봅니다. 조직 설정, 프로젝트 만들기와
          지우기, 구성원의 변경 기록을 볼 수 있습니다.
        </p>
        {body}
      </div>
    </div>
  );
}
