import {
  SplashScreen,
  type ValueProposition,
} from "@/src/components/ui/SplashScreen";
import { ThumbsUp, Star, LineChart, Code } from "@langfuse/icons";

export function ScoresOnboarding() {
  const valuePropositions: ValueProposition[] = [
    {
      title: "사용자 의견 모으기",
      description:
        "사용자의 좋아요와 싫어요를 모아 좋은 답과 나쁜 답을 찾습니다",
      icon: ThumbsUp,
    },
    {
      title: "모델로 평가하기",
      description: "LLM으로 앱의 답을 자동으로 평가합니다",
      icon: Star,
    },
    {
      title: "품질 지표 살펴보기",
      description: "시간에 따른 품질 지표를 보고 흐름과 문제를 찾습니다",
      icon: LineChart,
    },
    {
      title: "지표를 직접 정하기",
      description: "LLM 앱과 관련된 어떤 지표든 점수로 남길 수 있습니다",
      icon: Code,
    },
  ];

  return (
    <SplashScreen
      title="점수 시작하기"
      description="사용자 의견, 모델 평가, 사람 평가로 LLM 앱의 품질과 안전을 점수로 남깁니다. API와 SDK로 직접 정한 지표도 남길 수 있습니다."
      valuePropositions={valuePropositions}
      secondaryAction={{
        label: "더 알아보기",
        href: "https://langfuse.com/docs/evaluation/evaluation-methods/custom-scores",
      }}
      videoSrc="https://static.langfuse.com/prod-assets/onboarding/scores-overview-v1.mp4"
    />
  );
}
