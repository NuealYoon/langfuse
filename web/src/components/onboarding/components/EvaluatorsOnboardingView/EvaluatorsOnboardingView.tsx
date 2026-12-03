import { Bot, Gauge, Zap, BarChart4 } from "@langfuse/icons";

import {
  type ActionConfig,
  SplashScreen,
  type ValueProposition,
} from "@/src/components/ui/SplashScreen";

const llmAsJudgeValuePropositions: ValueProposition[] = [
  {
    title: "자동으로 평가하기",
    description:
      "사람이 보지 않아도 LLM-as-a-judge가 Trace를 자동으로 평가합니다",
    icon: Bot,
  },
  {
    title: "품질 재기",
    description: "평가 기준을 직접 정해 LLM의 답이 얼마나 좋은지 잽니다",
    icon: Gauge,
  },
  {
    title: "많은 양을 평가하기",
    description: "뽑는 비율을 정해 Trace 수천 개를 자동으로 평가합니다",
    icon: Zap,
  },
  {
    title: "성능 살펴보기",
    description: "시간에 따른 평가 지표를 보고 흐름과 나아진 점을 찾습니다",
    icon: BarChart4,
  },
];

export function EvaluatorsOnboardingView({
  codeEvaluatorLanguageDescription,
  createEvaluatorAction,
}: {
  codeEvaluatorLanguageDescription: string | null;
  createEvaluatorAction: ActionConfig;
}) {
  if (codeEvaluatorLanguageDescription) {
    return (
      <SplashScreen
        title="평가 시작하기"
        description={
          <>
            평가자는 Trace와 Observation에 점수를 자동으로 매깁니다. 평가자는 두
            종류입니다.
            <ul className="text-muted-foreground mx-auto mt-2 max-w-2xl list-disc space-y-2 pl-5 text-left text-sm">
              <li>
                <span className="text-foreground font-bold">
                  LLM-as-a-judge 평가자
                </span>
                : 글로 적은 기준에 따라 LLM이 점수를 매깁니다.
              </li>
              <li>
                <span className="text-foreground font-bold">코드 평가자</span>:{" "}
                {codeEvaluatorLanguageDescription} 코드로 정해진 규칙에 따라
                점수를 매깁니다.
              </li>
            </ul>
          </>
        }
        primaryAction={createEvaluatorAction}
        secondaryAction={{
          label: "더 알아보기",
          href: "https://langfuse.com/docs/evaluation",
        }}
      />
    );
  }

  return (
    <SplashScreen
      title="LLM-as-a-Judge 평가 시작하기"
      description="평가 틀과 평가자를 만들면 LLM-as-a-judge가 Trace에 점수를 자동으로 매깁니다. 기준을 직접 정해 답의 품질을 잴 수 있습니다."
      valuePropositions={llmAsJudgeValuePropositions}
      primaryAction={createEvaluatorAction}
      secondaryAction={{
        label: "더 알아보기",
        href: "https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge",
      }}
      videoSrc="https://static.langfuse.com/prod-assets/onboarding/scores-llm-as-a-judge-overview-v1.mp4"
    />
  );
}
