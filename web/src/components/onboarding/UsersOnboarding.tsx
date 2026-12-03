import React from "react";
import { SplashScreen } from "@/src/components/ui/SplashScreen";
import { ActionButton } from "@/src/components/ActionButton";

export function UsersOnboarding() {
  return (
    <SplashScreen
      title="아직 사용자를 기록하지 않습니다"
      description="Trace에 사용자 ID를 넣으면 사용자마다 비용과 평가 같은 지표를 볼 수 있어, LLM 앱을 어떻게 쓰는지 더 잘 알 수 있습니다."
      videoSrc="https://static.langfuse.com/prod-assets/onboarding/users-overview-v1.mp4"
    >
      <div className="mt-8">
        <h3 className="mb-4 text-2xl font-bold">사용자 기록 시작하기</h3>
        <p className="text-muted-foreground mb-4 text-sm">
          사용자를 기록하려면 Trace에 <code>userId</code>를 넣어야 합니다.
        </p>
        <ActionButton
          href="https://langfuse.com/docs/observability/features/users"
          variant="default"
        >
          설명 읽기
        </ActionButton>
      </div>
    </SplashScreen>
  );
}
