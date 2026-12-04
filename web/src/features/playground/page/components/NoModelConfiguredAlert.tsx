import { AlertCircle, Settings } from "@langfuse/icons";
import Link from "next/link";
import { Alert } from "@/src/components/design-system/Alert/Alert";

interface NoModelConfiguredAlertProps {
  projectId: string;
}

export function NoModelConfiguredAlert({
  projectId,
}: NoModelConfiguredAlertProps) {
  return (
    <div className="px-4 pt-4">
      <Alert variant="warning" icon={AlertCircle}>
        <Alert.Title>설정한 LLM 연결이 없습니다</Alert.Title>
        <Alert.Description>
          시험해 보기를 쓰려면 모델을 먼저 설정해야 합니다.{" "}
          <Link
            href={`/project/${projectId}/settings/llm-connections`}
            className="font-bold underline underline-offset-4 hover:text-yellow-900 dark:hover:text-yellow-300"
          >
            <Settings size="sm" __rawClassName="inline" /> LLM 연결 설정
          </Link>
          에서 LLM API 키를 추가하고 모델을 설정하세요.
        </Alert.Description>
      </Alert>
    </div>
  );
}
