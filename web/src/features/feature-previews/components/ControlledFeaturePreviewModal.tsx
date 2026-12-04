/* eslint-disable no-nested-ternary */
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { useSession } from "next-auth/react";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { useReadPath } from "@/src/features/events/hooks/useReadPath";
import { V4_PREVIEW_LABEL } from "@/src/features/events/lib/v4PreviewLabel";
import { featurePreviewLabels } from "@/src/features/feature-flags/available-flags";
import { useInternalFeaturesEnabled } from "@/src/features/feature-flags/hooks/useInternalFeaturesEnabled";
import { api } from "@/src/utils/api";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";

import {
  FeaturePreviewModal,
  type PreviewFlag,
  type PreviewState,
} from "./FeaturePreviewModal";

type ControlledFeaturePreviewModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ControlledFeaturePreviewModal({
  open,
  onOpenChange,
}: ControlledFeaturePreviewModalProps) {
  const authSession = useSession();
  const internalViewEnabled = useInternalFeaturesEnabled();
  const { isV4 } = useReadPath();
  const capture = usePostHogClientCapture();
  const setFeaturePreviewEnabled =
    api.userAccount.setFeaturePreviewEnabled.useMutation({
      onSuccess: async (_data, variables) => {
        await authSession.update();
        capture("user_settings:feature_preview_toggled", {
          feature: variables.flag,
          isEnabled: variables.enabled,
        });
        showSuccessToast({
          operation: "user_feature_preview.update",
          title: "미리 써 보기를 고쳤습니다",
          description: `「${featurePreviewLabels[variables.flag]}」을(를) ${variables.enabled ? "켰습니다" : "껐습니다"}.`,
        });
      },
      onError: (error) => {
        showErrorToast(
          "미리 써 보기를 고치지 못했습니다",
          error.message,
          classifyTrpcToastError(error, "user_feature_preview.update"),
        );
      },
    });

  const onToggle = (flag: PreviewFlag) => (enabled: boolean) =>
    setFeaturePreviewEnabled.mutate({ flag, enabled });

  const isTopicsEnabled =
    internalViewEnabled ||
    authSession.data?.user?.featureFlags.langfuseTopics === true;

  const isModernSessionEnabled =
    isV4 &&
    (authSession.data?.user?.featureFlags.sessionViewV2 === true ||
      authSession.data?.environment.enableExperimentalFeatures === true);

  const state: Partial<Record<PreviewFlag, PreviewState>> = {
    ...(internalViewEnabled ||
    authSession.data?.user?.featureFlags.unifiedTraceSessionView === true
      ? {
          unifiedTraceSessionView: {
            enabled:
              isV4 &&
              authSession.data?.user?.featureFlags.unifiedTraceSessionView ===
                true,
            disabled: !isV4,
            warningReason: !isV4
              ? `Trace · Session 통합 화면을 쓰려면 ${V4_PREVIEW_LABEL}이(가) 켜져 있어야 합니다.`
              : undefined,
            onToggle: onToggle("unifiedTraceSessionView"),
            isToggling: setFeaturePreviewEnabled.isPending,
          },
        }
      : {}),
    ...(isTopicsEnabled
      ? {
          langfuseTopics: {
            enabled: isTopicsEnabled,
            disabled: internalViewEnabled,
            warningReason: internalViewEnabled
              ? "내부 보기라서 Topics가 켜져 있습니다. 따로 켜 두지 않았다면 외부 보기로 바꿀 때 숨겨집니다."
              : undefined,
            onToggle: onToggle("langfuseTopics"),
            isToggling: setFeaturePreviewEnabled.isPending,
          },
        }
      : {}),
    sessionViewV2: {
      enabled: isModernSessionEnabled,
      disabled:
        !isV4 ||
        authSession.data?.environment.enableExperimentalFeatures === true,
      warningReason: !isV4
        ? `새 Session 화면은 이벤트 기반 Session 화면에서만 쓸 수 있습니다. 쓰려면 ${V4_PREVIEW_LABEL}을(를) 켜세요.`
        : authSession.data?.environment.enableExperimentalFeatures === true
          ? "LANGFUSE_ENABLE_EXPERIMENTAL_FEATURES로 켜져 있어서 사용자가 따로 꺼도 꺼지지 않습니다."
          : undefined,
      onToggle: onToggle("sessionViewV2"),
      isToggling: setFeaturePreviewEnabled.isPending,
    },
    sessionViewV2Timeline: {
      enabled:
        isModernSessionEnabled &&
        (authSession.data?.user?.featureFlags.sessionViewV2Timeline === true ||
          authSession.data?.environment.enableExperimentalFeatures === true),
      disabled:
        !isModernSessionEnabled ||
        authSession.data?.environment.enableExperimentalFeatures === true,
      warningReason: !isV4
        ? `새 Session 화면은 이벤트 기반 Session 화면에서만 쓸 수 있습니다. 쓰려면 ${V4_PREVIEW_LABEL}을(를) 켜세요.`
        : !isModernSessionEnabled
          ? "Session 시간 순서를 켜기 전에 새 Session 화면을 먼저 켜세요."
          : authSession.data?.environment.enableExperimentalFeatures === true
            ? "LANGFUSE_ENABLE_EXPERIMENTAL_FEATURES로 켜져 있어서 사용자가 따로 꺼도 꺼지지 않습니다."
            : undefined,
      onToggle: onToggle("sessionViewV2Timeline"),
      isToggling: setFeaturePreviewEnabled.isPending,
    },
  };

  return (
    <FeaturePreviewModal
      open={open}
      onOpenChange={onOpenChange}
      state={state}
    />
  );
}
