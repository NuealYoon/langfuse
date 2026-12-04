import Header from "@/src/components/layouts/header";
import { Alert } from "@/src/components/design-system/Alert/Alert";
import { ConnectedBatchExportsTable } from "@/src/features/batch-exports/components/BatchExportsTable/ConnectedBatchExportsTable";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";

export function BatchExportsSettingsPage(props: { projectId: string }) {
  const hasAccess = useHasProjectAccess({
    projectId: props.projectId,
    scope: "batchExports:read",
  });

  return (
    <>
      <Header title="내보내기" />
      <p className="mb-4 text-sm">
        Langfuse 곳곳의 내보내기 단추로 큰 자료를 원하는 형식으로 내보냅니다.
        내보내기는 뒤에서 처리하며, 아래에 적힌 기한까지 내려받을 수 있습니다.
        준비되면 이메일로 알립니다.
      </p>
      {hasAccess ? (
        <ConnectedBatchExportsTable projectId={props.projectId} />
      ) : (
        <Alert>
          <Alert.Title>볼 수 없습니다</Alert.Title>
          <Alert.Description>
            묶어 내보내기를 볼 권한이 없습니다.
          </Alert.Description>
        </Alert>
      )}
    </>
  );
}
