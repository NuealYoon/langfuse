import React from "react";
import { SplashScreen } from "@/src/components/ui/SplashScreen";
import { ActionButton } from "@/src/components/ActionButton";

export function SessionsOnboarding() {
  return (
    <SplashScreen
      title="아직 Session을 기록하지 않습니다"
      description="Session은 같은 일이나 같은 대화에 속한 Trace를 묶습니다."
      videoSrc="https://static.langfuse.com/prod-assets/onboarding/sessions-overview-v1.mp4"
    >
      <div className="mt-8">
        <h3 className="mb-4 text-2xl font-bold">Session 기록 시작하기</h3>
        <p className="text-muted-foreground mb-4 text-sm">
          Session을 기록하려면 Trace에 <code>sessionId</code>를 넣어야 합니다.
        </p>
        <ActionButton
          href="https://langfuse.com/docs/observability/features/sessions"
          variant="default"
        >
          설명 읽기
        </ActionButton>
      </div>
    </SplashScreen>
  );
}
