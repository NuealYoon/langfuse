import { type ReactNode } from "react";

import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";
import {
  type PagerDutyTestEventState,
  type PagerDutyTestEventTarget,
} from "../hooks/usePagerDutyTestEvent";

/** PagerDutyTestEventDialogController warns that a test alert pages whoever is on call, then triggers it. */
export function PagerDutyTestEventDialogController({
  testEvent,
  children,
}: {
  testEvent: PagerDutyTestEventState;
  children: (control: {
    openDialog: (target: PagerDutyTestEventTarget) => void;
  }) => ReactNode;
}) {
  return (
    <ConfirmationDialogController<PagerDutyTestEventTarget>
      title="PagerDuty 시험 이벤트 보내기"
      text="PagerDuty 서비스에 실제 심각 등급의 시험 알림을 만들고 당번을 호출합니다. 알림이 도착하면 여기서 해결하세요."
      confirmLabel="시험 이벤트 보내기"
      variant="default"
      loading={testEvent.isSending}
      error={testEvent.sendError}
      onAfterDismiss={testEvent.onResetSend}
      onConfirm={testEvent.onSend}
    >
      {({ openDialog }) => children({ openDialog })}
    </ConfirmationDialogController>
  );
}
