import React from "react";
import { CodeSection } from "@/src/components/design-system/CodeSection/CodeSection";

export const WebhookSecretRender = ({
  webhookSecret,
}: {
  webhookSecret: string;
}) => {
  return (
    <div className="mb-4">
      <div className="font-bold">Webhook 비밀 키</div>
      <div className="my-2 text-sm">
        이 비밀 키는 한 번만 볼 수 있습니다. 필요하면 자동 실행 설정에서 다시
        만들 수 있습니다. 이 키로 엔드포인트에서 Webhook 서명을 확인하세요.
      </div>
      <CodeSection variant="outline" content={webhookSecret} />
    </div>
  );
};
