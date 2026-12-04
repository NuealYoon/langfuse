import Header from "@/src/components/layouts/header";
import { Alert } from "@/src/components/design-system/Alert/Alert";
import { type RouterOutputs } from "@/src/utils/api";

type PostHogIntegrationConfig = NonNullable<
  RouterOutputs["posthogIntegration"]["get"]["config"]
>;

/**
 * PostHogStatusSection surfaces the persisted export fault next to the sync
 * line. Neither is gated on `enabled`: a customer-config fault auto-disables
 * the integration, so gating would hide the explanation at the one moment it
 * is needed, and a manually disabled integration would render a bare header.
 */
export const PostHogStatusSection = ({
  config,
}: {
  config: PostHogIntegrationConfig;
}) => {
  return (
    <>
      <Header title="상태" className="mt-8" />
      {config.lastError && (
        <div className="mb-4">
          <Alert variant="destructive">
            {/* A fault normally arrives with the auto-disable, but the disable is
                            skipped when the host changed mid-run, leaving a fault on a still
                            enabled integration — so only promise "disabled" when it is. */}
            <Alert.Title>
              {config.enabled
                ? "마지막 내보내기에 실패했습니다"
                : "내보내기가 꺼졌습니다. 조치가 필요합니다"}
            </Alert.Title>
            <Alert.Description>
              {config.lastError}
              {config.lastErrorAt && (
                <>
                  <br />
                  <span className="text-xs opacity-70">
                    {new Date(config.lastErrorAt).toLocaleString()}
                  </span>
                </>
              )}
            </Alert.Description>
          </Alert>
        </div>
      )}
      <p className="text-primary text-sm">
        여기까지 보냈습니다:{" "}
        {config.lastSyncAt
          ? new Date(config.lastSyncAt).toLocaleString()
          : "아직 없음(대기 중)"}
      </p>
    </>
  );
};
