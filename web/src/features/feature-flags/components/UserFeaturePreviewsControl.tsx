import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { useId, useState, type ReactNode } from "react";
import { useSession } from "next-auth/react";

import { Switch } from "@/src/components/design-system/Switch/Switch";
import { Button } from "@/src/components/ui/button";
import { HoverCard } from "@/src/components/design-system/HoverCard/HoverCard";
import { PopoverContent } from "@/src/components/ui/popover";
import {
  featurePreviewLabels,
  defaultOnFeaturePreviewFlags,
  userFeaturePreviewFlags,
  type FeaturePreviewFlag,
} from "@/src/features/feature-flags/available-flags";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { api } from "@/src/utils/api";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";

type FeaturePreviewManagement = {
  allowed: boolean;
};

export function UserFeaturePreviewsControl({
  orgId,
  userId,
  featurePreviews,
  management,
  children,
}: {
  orgId: string;
  userId: string;
  featurePreviews: Record<FeaturePreviewFlag, boolean>;
  management: FeaturePreviewManagement;
  children: (props: {
    enabledCount: number;
    totalCount: number;
    content: ReactNode;
  }) => ReactNode;
}) {
  const session = useSession();
  const descriptionId = useId();
  const [pendingFlags, setPendingFlags] = useState<Set<FeaturePreviewFlag>>(
    new Set(),
  );
  const capture = usePostHogClientCapture();
  const utils = api.useUtils();
  const organizationDefaults =
    api.organizations.getFeatureFlagOrgDefaults.useQuery(
      { orgId },
      { enabled: management.allowed },
    );
  const updatePreview = api.members.setUserFeaturePreviewEnabled.useMutation({
    onSuccess: async (_result, variables) => {
      capture("organization_settings:user_feature_flag_toggled", {
        feature: variables.flag,
        isEnabled: variables.enabled,
      });
      await utils.members.allFromOrg.invalidate();
      if (variables.userId === session.data?.user?.id) {
        await session.update();
      }
      showSuccessToast({
        operation: "user_feature_preview.update",
        title: "미리 써 보기를 고쳤습니다",
        description: `이 사용자에게 「${featurePreviewLabels[variables.flag]}」을(를) ${variables.enabled ? "켰습니다" : "껐습니다"}.`,
      });
    },
    onError: async (error) => {
      await utils.members.allFromOrg.invalidate();
      showErrorToast(
        "미리 써 보기를 고치지 못했습니다",
        "권한이 바뀌었을 수 있습니다. 새로 고친 뒤 다시 시도하세요.",
        classifyTrpcToastError(error, "user_feature_preview.update"),
      );
    },
  });
  const enabledCount = userFeaturePreviewFlags.filter(
    (flag) => featurePreviews[flag],
  ).length;
  const totalCount = userFeaturePreviewFlags.length;

  if (!management.allowed) {
    return (
      <HoverCard
        openDelay={0}
        closeDelay={0}
        placement="left"
        content={
          <div className="w-64 p-3">
            <p id={descriptionId} className="text-xs">
              이 사용자가 속한 모든 조직의 관리자여야 이 설정을 바꿀 수
              있습니다.
            </p>
          </div>
        }
      >
        {({ getTriggerProps }) => (
          <span
            className="inline-flex cursor-not-allowed"
            tabIndex={0}
            {...getTriggerProps()}
          >
            <Button
              variant="outline"
              size="sm"
              disabled
              aria-describedby={descriptionId}
            >
              {enabledCount}/{totalCount} enabled
            </Button>
          </span>
        )}
      </HoverCard>
    );
  }

  return children({
    enabledCount,
    totalCount,
    content: (
      <PopoverContent align="end" className="w-80">
        <div className="flex flex-col gap-3">
          <div>
            <h4 className="text-sm font-bold">미리 써 보기</h4>
            <p className="text-muted-foreground text-xs">
              바꾼 내용은 모든 조직에서 이 사용자에게 적용됩니다.
            </p>
          </div>
          {userFeaturePreviewFlags.map((flag) => {
            const disabledByOrganization =
              defaultOnFeaturePreviewFlags.some(
                (defaultFlag) => defaultFlag === flag,
              ) &&
              organizationDefaults.data !== undefined &&
              !organizationDefaults.data.defaults.includes(flag);
            return (
              <div
                key={flag}
                className="flex items-center justify-between gap-4"
              >
                <div className="flex flex-col gap-1">
                  <span className="text-sm">{featurePreviewLabels[flag]}</span>
                  {disabledByOrganization ? (
                    <p
                      id={`${descriptionId}-${flag}`}
                      className="text-muted-foreground text-xs"
                    >
                      이 조직에서는 꺼져 있습니다. 이 사용자의 설정을 바꾸려면
                      먼저 조직 기본값을 켜세요.
                    </p>
                  ) : null}
                </div>
                <Switch
                  size="sm"
                  aria-label={`이 사용자의 ${featurePreviewLabels[flag]} 켜고 끄기`}
                  aria-describedby={
                    disabledByOrganization
                      ? `${descriptionId}-${flag}`
                      : undefined
                  }
                  checked={featurePreviews[flag]}
                  disabled={
                    pendingFlags.has(flag) ||
                    disabledByOrganization ||
                    organizationDefaults.isPending ||
                    organizationDefaults.isError
                  }
                  onCheckedChange={(enabled) => {
                    setPendingFlags((current) => new Set(current).add(flag));
                    updatePreview.mutate(
                      {
                        orgId,
                        userId,
                        flag,
                        enabled,
                      },
                      {
                        onSettled: () => {
                          setPendingFlags((current) => {
                            const next = new Set(current);
                            next.delete(flag);
                            return next;
                          });
                        },
                      },
                    );
                  }}
                />
              </div>
            );
          })}
        </div>
      </PopoverContent>
    ),
  });
}
