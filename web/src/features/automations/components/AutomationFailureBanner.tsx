import { AlertTriangle, X } from "@langfuse/icons";
import { Button } from "@/src/components/ui/button";
import { Alert } from "@/src/components/design-system/Alert/Alert";

interface AutomationFailureBannerProps {
  failureCount: number;
  onDismiss: () => void;
}

export const AutomationFailureBanner = ({
  failureCount,
  onDismiss,
}: AutomationFailureBannerProps) => {
  return (
    <div className="mb-4">
      <Alert variant="destructive" icon={AlertTriangle}>
        <Alert.Description>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <strong>
                Webhook이 {failureCount}번 이상 잇달아 실패해서 이 자동 실행이
                꺼졌습니다.
              </strong>
              <div className="mt-2 text-sm">
                아래 실행 기록을 보고 Webhook 엔드포인트의 문제를 고친 다음 자동
                실행을 다시 켜세요.
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onDismiss}
              className="ml-4 h-6 w-6 p-0"
            >
              <X size="base" color="default" />
            </Button>
          </div>
        </Alert.Description>
      </Alert>
    </div>
  );
};
