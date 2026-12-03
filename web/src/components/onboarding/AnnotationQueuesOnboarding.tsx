import {
  SplashScreen,
  type ValueProposition,
} from "@/src/components/ui/SplashScreen";
import { ClipboardCheck, Users, BarChart4, GitMerge } from "@langfuse/icons";
import { CreateOrEditAnnotationQueueButton } from "@/src/features/annotation-queues/components/CreateOrEditAnnotationQueueButton";

export function AnnotationQueuesOnboarding({
  projectId,
}: {
  projectId: string;
}) {
  const valuePropositions: ValueProposition[] = [
    {
      title: "점수 매기는 일 관리",
      description:
        "사람 평가 목록을 만들고 관리해 점수를 쉽게 매깁니다",
      icon: ClipboardCheck,
    },
    {
      title: "평가하는 사람과 함께 일하기",
      description:
        "팀원을 초대해 LLM의 답을 평가하게 합니다",
      icon: Users,
    },
    {
      title: "평가 현황 보기",
      description:
        "팀의 평가 진행과 품질 지표를 살펴봅니다",
      icon: BarChart4,
    },
    {
      title: "다른 평가의 기준으로 쓰기",
      description:
        "사람이 평가한 자료를 기준으로 다른 평가 지표를 살펴봅니다",
      icon: GitMerge,
    },
  ];

  return (
    <SplashScreen
      title="사람 평가 목록 시작하기"
      description="LLM 프로젝트에서 사람이 하는 평가를 관리합니다. 목록을 만들고, 평가 지표를 정하고, 진행을 살펴볼 수 있습니다."
      valuePropositions={valuePropositions}
      primaryAction={{
        label: "Create Annotation Queue",
        component: (
          <CreateOrEditAnnotationQueueButton
            variant="default"
            projectId={projectId}
            size="lg"
          />
        ),
      }}
      secondaryAction={{
        label: "더 알아보기",
        href: "https://langfuse.com/docs/scores/annotation",
      }}
      videoSrc="https://static.langfuse.com/prod-assets/onboarding/annotation-queue-overview-v1.mp4"
    />
  );
}
