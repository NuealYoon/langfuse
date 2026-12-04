import React from "react";
import { CheckCircle, AlertCircle, Unlink } from "@langfuse/icons";
import { Badge } from "@/src/components/design-system/Badge/Badge";
import { Button } from "@/src/components/design-system/Button/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Alert } from "@/src/components/design-system/Alert/Alert";
import { api } from "@/src/utils/api";
import { SlackConnectButton } from "@/src/features/slack/components/SlackConnectButton";
import { SlackDisconnectDialogController } from "@/src/features/slack/components/SlackDisconnectDialogController";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";

/**
 * Props for the SlackConnectionCard component
 */
interface SlackConnectionCardProps {
  /** Project ID for the Slack integration */
  projectId: string;
  /** Whether the component is disabled */
  disabled?: boolean;
  /** Optional callback when connection status changes */
  onConnectionChange?: (connected: boolean) => void;
  /** Whether to show the connect button in the card */
  showConnectButton?: boolean;
}

/**
 * A reusable card component that displays Slack connection status and management controls.
 *
 * This component handles:
 * - Displaying current connection status
 * - Showing team information when connected
 * - Providing connection and disconnection actions
 * - Handling error states with appropriate messaging
 *
 * The component automatically fetches the integration status and updates when the connection changes.
 *
 * @param projectId - The project ID for the Slack integration
 * @param disabled - Whether the component should be disabled
 * @param onConnectionChange - Optional callback when connection status changes
 * @param showConnectButton - Whether to show the connect button in the card (default: true)
 */
export const SlackConnectionCard: React.FC<SlackConnectionCardProps> = ({
  projectId,
  disabled = false,
  onConnectionChange,
  showConnectButton = true,
}) => {
  // Connecting and disconnecting a workspace is project integration config,
  // separate from managing the automations that use it.
  const canManageIntegration = useHasProjectAccess({
    projectId,
    scope: "integrations:CRUD",
  });

  // Get Slack integration status
  const {
    data: integrationStatus,
    isLoading,
    refetch: refetchStatus,
    error: statusError,
  } = api.slack.getIntegrationStatus.useQuery(
    { projectId },
    {
      enabled: !!projectId,
      // Refetch every 30 seconds to keep status up to date
      refetchInterval: 30000,
    },
  );

  // Handle connection status change
  const handleConnectionChange = (connected: boolean) => {
    refetchStatus();
    onConnectionChange?.(connected);
  };

  // Handle loading state
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">Slack 연결</CardTitle>
          <CardDescription>연결 상태를 확인하는 중…</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground flex items-center gap-2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            <span>불러오는 중…</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Handle error state
  if (statusError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">Slack 연결</CardTitle>
          <CardDescription>연결 상태를 불러오지 못했습니다</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert icon={AlertCircle}>
            <Alert.Description>
              Slack 연동 상태를 불러오지 못했습니다. 다시 시도하세요.
            </Alert.Description>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // Handle not connected state
  if (!integrationStatus?.isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">Slack 연결</CardTitle>
          <CardDescription>
            알림을 보내려면 Slack 워크스페이스를 연결하세요
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {integrationStatus?.error && (
            <Alert icon={AlertCircle}>
              <Alert.Description>{integrationStatus.error}</Alert.Description>
            </Alert>
          )}

          <div className="space-y-2">
            <p className="text-muted-foreground text-sm">
              Slack 워크스페이스를 연결하면 자동 실행의 알림을 바로 받을 수
              있습니다.
            </p>

            {!canManageIntegration && (
              <p className="text-muted-foreground text-sm">
                프로젝트 관리자에게 Slack을 연결해 달라고 하세요.
              </p>
            )}

            {showConnectButton && (
              <SlackConnectButton
                projectId={projectId}
                disabled={disabled || !canManageIntegration}
                onSuccess={() => handleConnectionChange(true)}
                onError={(error: Error) => {
                  console.error("Slack connection error:", error);
                }}
              />
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Handle connected state
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">Slack 연결</CardTitle>
        <CardDescription>
          Slack 워크스페이스에 연결되어 있습니다
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Connection Status */}
        <div className="flex items-center gap-2">
          <CheckCircle size="base" __rawClassName="text-green-500" />
          <span className="text-sm font-bold">연결됨</span>
        </div>

        {/* Team Information */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold">워크스페이스:</span>
            <Badge color="filled" text={integrationStatus.teamName ?? ""} />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-bold">팀 ID:</span>
            <Badge color="outline" text={integrationStatus.teamId ?? ""} />
          </div>

          {integrationStatus.botUserId && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">봇 사용자:</span>
              <Badge color="outline" text={integrationStatus.botUserId} />
            </div>
          )}
        </div>

        {/* Management Actions */}
        <div className="flex gap-2 pt-2">
          <SlackDisconnectDialogController
            projectId={projectId}
            onSuccess={() => handleConnectionChange(false)}
            onError={(error: Error) => {
              console.error("Slack disconnection error:", error);
            }}
          >
            {({ isPending, openDialog }) => (
              <Button
                text="연결 끊기"
                icon={Unlink}
                variant="destructive"
                size="sm"
                onClick={openDialog}
                disabled={disabled || isPending || !canManageIntegration}
              />
            )}
          </SlackDisconnectDialogController>

          <Button
            text="상태 새로 고침"
            variant="secondary"
            size="sm"
            onClick={() => refetchStatus()}
            disabled={disabled}
          />
        </div>
      </CardContent>
    </Card>
  );
};
