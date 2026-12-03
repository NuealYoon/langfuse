import {
  SplashScreen,
  type ValueProposition,
} from "@/src/components/ui/SplashScreen";
import { FileText, GitBranch, Zap, BarChart4 } from "@langfuse/icons";

export function PromptsOnboarding({ projectId }: { projectId: string }) {
  const valuePropositions: ValueProposition[] = [
    {
      title: "코드와 따로 관리하기",
      description: "앱을 다시 배포하지 않고 새 Prompt를 쉽고 빠르게 적용합니다",
      icon: FileText,
    },
    {
      title: "화면이나 코드로 고치기",
      description:
        "개발자가 아니어도 화면에서 쉽게 고칠 수 있고, 개발자는 API와 SDK로도 고칠 수 있습니다",
      icon: GitBranch,
    },
    {
      title: "빠르고 안정적으로 쓰기",
      description: "앱 쪽에 저장해 두고 써서 느려지거나 끊기는 일을 막습니다",
      icon: Zap,
    },
    {
      title: "지표 견주기",
      description: "Prompt 버전마다 걸린 시간, 비용, 평가 지표를 살펴봅니다",
      icon: BarChart4,
    },
  ];

  return (
    <SplashScreen
      title="프롬프트 관리 시작하기"
      description="Prompt를 한곳에서 관리하고, 버전을 남기고, 함께 고칠 수 있습니다. LLM 앱의 성능이 좋아지고 관리가 쉬워집니다."
      valuePropositions={valuePropositions}
      primaryAction={{
        label: "새 Prompt",
        href: `/project/${projectId}/prompts/new`,
      }}
      secondaryAction={{
        label: "더 알아보기",
        href: "https://langfuse.com/docs/prompt-management/get-started",
      }}
    />
  );
}
