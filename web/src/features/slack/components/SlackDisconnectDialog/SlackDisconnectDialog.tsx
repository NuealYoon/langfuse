import { Unlink } from "@langfuse/icons";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";

export interface SlackDisconnectDialogProps {
  isPending: boolean;
  onConfirm: () => void;
}

export function SlackDisconnectDialog({
  isPending,
  onConfirm,
}: SlackDisconnectDialogProps) {
  return (
    <Dialog
      size="sm"
      title="Slack 연결을 끊을까요?"
      actions={[
        {
          label: "연결 끊기",
          icon: Unlink,
          variant: "destructive",
          loading: isPending,
          onClick: onConfirm,
        },
      ]}
    >
      <Dialog.Body>
        <p>이 프로젝트와 Slack 워크스페이스의 연결을 끊고 다음 일을 합니다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Slack 워크스페이스에서 봇을 뺍니다</li>
          <li>지금 있는 모든 Slack 자동 실행을 끕니다</li>
          <li>앞으로 Slack 알림을 보내지 않습니다</li>
          <li>저장된 워크스페이스 인증 정보를 지웁니다</li>
        </ul>
        <p className="text-muted-foreground">
          언제든 다시 연결할 수 있지만, 자동 실행은 다시 설정해야 합니다.
        </p>
      </Dialog.Body>
    </Dialog>
  );
}
