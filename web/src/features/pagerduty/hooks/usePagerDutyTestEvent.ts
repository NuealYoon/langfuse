import { useState } from "react";

import { type PagerDutyRegion } from "@langfuse/shared/pagerduty";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { api } from "@/src/utils/api";

/** usePagerDutyTestEvent triggers a critical test alert for the project and resolves it once it is open. */
export function usePagerDutyTestEvent(
  projectId: string,
): PagerDutyTestEventState {
  const canSend = useHasProjectAccess({
    projectId,
    scope: "automations:CUD",
  });
  const [isTestAlertOpen, setIsTestAlertOpen] = useState(false);
  const sendTestEvent = api.automations.sendPagerDutyTestEvent.useMutation({
    meta: { silentAllErrors: true },
  });
  const resolveTestEvent = api.automations.sendPagerDutyTestEvent.useMutation({
    onSuccess: () => {
      setIsTestAlertOpen(false);
      showSuccessToast({
        operation: "automations.sendPagerDutyTestEvent",
        title: "시험 이벤트를 해결했습니다",
        description: "PagerDuty가 시험 알림의 해결을 받았습니다.",
      });
    },
  });

  return {
    canSend,
    isTestAlertOpen,
    isSending: sendTestEvent.isPending,
    sendError: sendTestEvent.error?.message,
    onSend: async (target) => {
      await sendTestEvent.mutateAsync({
        projectId,
        ...target,
        step: "trigger",
      });
      setIsTestAlertOpen(true);
      showSuccessToast({
        operation: "automations.sendPagerDutyTestEvent",
        title: "시험 이벤트를 보냈습니다",
        description: "PagerDuty가 심각 등급의 시험 알림을 받았습니다.",
      });
    },
    onResetSend: () => sendTestEvent.reset(),
    isResolving: resolveTestEvent.isPending,
    onResolve: (target) =>
      resolveTestEvent.mutate({ projectId, ...target, step: "resolve" }),
  };
}

/** PagerDutyTestEventTarget is the key a test event goes to: the typed key, else the action's stored key. */
export type PagerDutyTestEventTarget = {
  region: PagerDutyRegion;
  routingKey?: string;
  actionId?: string;
};

/** PagerDutyTestEventState is what the test event buttons show and do. */
export type PagerDutyTestEventState = {
  canSend: boolean;
  isTestAlertOpen: boolean;
  isSending: boolean;
  sendError: string | undefined;
  onSend: (target: PagerDutyTestEventTarget) => Promise<void>;
  onResetSend: () => void;
  isResolving: boolean;
  onResolve: (target: PagerDutyTestEventTarget) => void;
};
