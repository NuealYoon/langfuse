import { Alert } from "@/src/components/design-system/Alert/Alert";
import { AlertTriangle } from "@langfuse/icons";
import { type EvalCapabilities } from "@/src/features/evals/hooks/useEvalCapabilities";
import {
  isTraceTarget,
  isEventTarget,
  isExperimentTarget,
  isDatasetTarget,
} from "@/src/features/evals/utils/typeHelpers";

interface EvalVersionCalloutProps {
  content: CalloutContent;
}

interface CalloutContent {
  title: string;
  description: React.ReactNode;
}

export const getEvalVersionCalloutContent = (
  targetObject: string,
  evalCapabilities: EvalCapabilities,
) => {
  // For event/observation target
  if (isEventTarget(targetObject)) {
    if (evalCapabilities.isNewCompatible) {
      return null;
    }

    return {
      title: "SDK 버전을 확인하세요",
      description: (
        <>
          이 평가자는 Observation을 평가하며 JS SDK v4+ 또는 Python SDK v3+가
          필요합니다. 지금 설정해 두면 SDK를 올린 뒤부터 실행됩니다.{" "}
          <a
            href="https://langfuse.com/docs/observability/sdk/upgrade-path"
            target="_blank"
            rel="noopener noreferrer"
            className="text-dark-blue font-bold hover:opacity-80"
          >
            더 알아보기
          </a>
          .
        </>
      ),
    };
  }

  // For experiment target (Experiment Runner SDK)
  if (isExperimentTarget(targetObject)) {
    if (!evalCapabilities.isNewCompatible) {
      return {
        title: "Experiment Runner SDK를 쓰는지 확인하세요",
        description: (
          <>
            Experiment Runner SDK는 JS SDK v4.4+ 또는 Python SDK v3.9+가
            필요합니다. 지금 설정해 두면 SDK를 올린 뒤부터 실행됩니다.{" "}
            <a
              href="https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk#experiment-runner-sdk"
              target="_blank"
              rel="noopener noreferrer"
              className="text-dark-blue font-bold hover:opacity-80"
            >
              Experiment Runner SDK 더 알아보기
            </a>
            .
          </>
        ),
      };
    }

    return null;
  }

  // For dataset target (legacy dataset run methods)
  if (isDatasetTarget(targetObject)) {
    // Forced-v3 projects keep trace evaluators as their intended experience —
    // no upgrade nag.
    if (evalCapabilities.forceV3Experience) {
      return null;
    }

    return {
      title: "옛 방식의 저수준 SDK 함수",
      description: (
        <>
          이 평가자는 옛 저수준 SDK 함수로 데이터셋 문항과 Trace를 직접 이은
          평가 실행의 Trace를 평가합니다. 더 빠르고 기능이 많은 Experiment
          Runner SDK로 바꿔 보세요.{" "}
          <a
            href="https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk#experiment-runner-sdk"
            target="_blank"
            rel="noopener noreferrer"
            className="text-dark-blue font-bold hover:opacity-80"
          >
            더 알아보기
          </a>
          .
        </>
      ),
    };
  }

  // For trace target
  if (isTraceTarget(targetObject)) {
    // Forced-v3 projects keep trace evaluators as their intended experience —
    // no upgrade nag.
    if (evalCapabilities.forceV3Experience) {
      return null;
    }

    return {
      title: "Observation 평가자로 바꿔 보세요",
      description: (
        <>
          Observation 평가자는 더 세밀하게 다룰 수 있고 쓰기 쉽습니다.
          Observation 평가자로 바꾸기를 권합니다.{" "}
          <a
            href="https://langfuse.com/faq/all/llm-as-a-judge-migration"
            target="_blank"
            rel="noopener noreferrer"
            className="text-dark-blue font-bold hover:opacity-80"
          >
            더 알아보기
          </a>
          .
        </>
      ),
    };
  }

  return null;
};

export function EvalVersionCallout({ content }: EvalVersionCalloutProps) {
  return (
    <div className="mt-2 w-full max-w-4xl">
      <Alert variant="warning" icon={AlertTriangle}>
        <Alert.Description>
          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-1">
              <span className="text-foreground font-bold">{content.title}</span>
              <span className="text-foreground text-sm">
                {content.description}
              </span>
            </div>
          </div>
        </Alert.Description>
      </Alert>
    </div>
  );
}
