import Header from "@/src/components/layouts/header";
import { Alert } from "@/src/components/design-system/Alert/Alert";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { ConnectedBatchActionsTable } from "./BatchActionsTable/ConnectedBatchActionsTable";

export function BatchActionsSettingsPage(props: { projectId: string }) {
  const hasAccess = useHasProjectAccess({
    projectId: props.projectId,
    scope: "datasets:CUD",
  });

  return (
    <>
      <Header title="묶음 작업" />
      <p className="mb-4 text-sm">
        표에서 한꺼번에 한 작업의 상태를 봅니다. 예: 데이터셋에 Observation
        넣기, Trace 지우기, 사람 평가 목록에 넣기. 작업은 뒤에서 따로
        처리합니다.
      </p>
      {hasAccess ? (
        <ConnectedBatchActionsTable projectId={props.projectId} />
      ) : (
        <Alert>
          <Alert.Title>볼 수 없습니다</Alert.Title>
          <Alert.Description>묶음 작업을 볼 권한이 없습니다.</Alert.Description>
        </Alert>
      )}
    </>
  );
}
