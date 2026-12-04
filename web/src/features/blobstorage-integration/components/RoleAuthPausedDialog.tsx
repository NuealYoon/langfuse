import { Dialog } from "@/src/components/design-system/Dialog/Dialog";

export function RoleAuthPausedDialog() {
  return (
    <Dialog
      title="내보내기를 끈 채로 연동을 저장했습니다"
      size="md"
      closeLabel="닫기"
    >
      <Dialog.Body>
        <p>
          IAM 역할이 아직 새 외부 ID를 믿지 않습니다. AWS 설정 안내의 신뢰
          정책을 역할에 추가하고 <strong>확인</strong>을 누른 다음 내보내기를
          다시 켜세요.
        </p>
      </Dialog.Body>
    </Dialog>
  );
}
