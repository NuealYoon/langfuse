import { PrettyJsonView } from "@/src/components/ui/PrettyJsonView";
import { type ReactNode } from "react";
import { Clock, Coins } from "@langfuse/icons";

import { Switch } from "@/src/components/design-system/Switch/Switch";

import {
  DecisionModelResultView,
  type DecisionModelQuestionResult,
} from "@/src/features/evals/v2/components/Evaluators/DecisionModel/DecisionModelResultView/DecisionModelResultView";
import { usdFormatter } from "@/src/utils/numbers";

export type TestResultPanelState =
  | { status: "empty" }
  | { status: "running" }
  | { status: "request-error"; message: string }
  | { status: "run-error"; message: string }
  | {
      status: "llm-success";
      score: string;
      reasoning: string | null;
    }
  | {
      status: "code-success";
      scores: Array<{
        name: string;
        value: string;
        comment: string | null;
      }>;
    }
  | { status: "decision-success"; results: DecisionModelQuestionResult[] };

export type TestResultPanelTitle =
  | "LLM Output"
  | "Code Output"
  | "Decision Model Output";

const TITLE_LABELS: Record<TestResultPanelTitle, string> = {
  "LLM Output": "LLM 출력",
  "Code Output": "코드 출력",
  "Decision Model Output": "판정 모델 출력",
};

/** One measurement of the test call in the header strip. */
function ResultStat({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Clock;
  title: string;
  children: ReactNode;
}) {
  return (
    <span
      className="text-muted-foreground inline-flex items-baseline gap-1 font-mono text-xs leading-none tabular-nums"
      title={title}
    >
      <Icon size="sm" __rawClassName="self-center" />
      <span>{children}</span>
    </span>
  );
}

function TestResultHeader({
  title,
  durationMs,
  estimatedCostUsd,
  rawOpen,
  onRawOpenChange,
  traceActions,
}: {
  title: TestResultPanelTitle;
  durationMs: number | null;
  estimatedCostUsd: number | null;
  rawOpen: boolean;
  onRawOpenChange: (open: boolean) => void;
  traceActions: ReactNode;
}) {
  return (
    <div className="bg-secondary text-secondary-foreground flex flex-wrap items-center gap-2 border-b px-3 py-2">
      <div className="flex flex-wrap items-baseline gap-2">
        <p className="text-sm leading-none font-bold">{TITLE_LABELS[title]}</p>
        {durationMs !== null ? (
          <ResultStat icon={Clock} title="시험 호출에 걸린 시간">
            {(durationMs / 1000).toFixed(2)}초
          </ResultStat>
        ) : null}
        {estimatedCostUsd !== null ? (
          <ResultStat
            icon={Coins}
            title="시험 호출의 예상 비용입니다. 저장할 때 하루 예상 비용을 계산하는 데도 씁니다"
          >
            {usdFormatter(estimatedCostUsd)}
          </ResultStat>
        ) : null}
      </div>
      <span className="ml-auto flex shrink-0 items-center gap-2">
        <label className="text-muted-foreground flex cursor-pointer items-center gap-1.5 text-xs">
          <Switch
            size="sm"
            checked={rawOpen}
            onCheckedChange={onRawOpenChange}
          />
          원본 출력
        </label>
        {traceActions}
      </span>
    </div>
  );
}

function RawOutputView({ rawOutput }: { rawOutput: unknown | null }) {
  if (rawOutput === null) {
    return (
      <p className="text-muted-foreground text-sm">
        이 실행의 원본 출력이 없습니다.
      </p>
    );
  }

  return (
    <div className="max-h-96 overflow-y-auto">
      <PrettyJsonView
        json={rawOutput}
        currentView="json"
        showNullValues
        stickyTopLevelKey={false}
        showObservationTypeBadge={false}
      />
    </div>
  );
}

/** Frame shared by the successful LLM and code outputs. */
function ResultCard({ children }: { children: ReactNode }) {
  return (
    <div className="bg-card text-card-foreground flex flex-col gap-3 rounded-md border p-3">
      {children}
    </div>
  );
}

/** The headline number a run produced. */
function ScoreValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-muted-foreground text-xs">{label}</span>
      <span className="font-mono text-2xl leading-none font-bold tabular-nums">
        {value}
      </span>
    </div>
  );
}

/** Prose that accompanies a score — model reasoning or a code comment. */
function ScoreNote({ label, children }: { label: string; children: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-muted-foreground text-xs">{label}</span>
      <p className="text-sm leading-relaxed">{children}</p>
    </div>
  );
}

function LlmResultView({
  score,
  reasoning,
}: Omit<Extract<TestResultPanelState, { status: "llm-success" }>, "status">) {
  return (
    <ResultCard>
      <ScoreValue label="점수" value={score} />
      {reasoning ? (
        <ScoreNote label="모델이 적은 이유">{reasoning}</ScoreNote>
      ) : null}
    </ResultCard>
  );
}

function CodeResultView({
  scores,
}: Omit<Extract<TestResultPanelState, { status: "code-success" }>, "status">) {
  return (
    <ResultCard>
      {scores.map((score, index) => (
        <div
          key={index}
          className="flex flex-col gap-2 border-t pt-3 first:border-t-0 first:pt-0"
        >
          <ScoreValue label={score.name} value={score.value} />
          {score.comment ? (
            <ScoreNote label="의견">{score.comment}</ScoreNote>
          ) : null}
        </div>
      ))}
    </ResultCard>
  );
}

function RunErrorView({ message }: { message: string }) {
  return (
    <div className="border-destructive/40 bg-destructive/5 flex flex-col gap-1 rounded-md border p-3">
      <p className="text-destructive text-sm font-bold">
        시험 실행에 실패했습니다
      </p>
      <p className="text-sm">{message}</p>
    </div>
  );
}

// One renderer per status, each typed against its own payload.
const RESULT_VIEWS: {
  [Status in TestResultPanelState["status"]]: (
    result: Extract<TestResultPanelState, { status: Status }>,
  ) => ReactNode;
} = {
  empty: () => (
    <p className="text-muted-foreground text-sm">아직 시험하지 않았습니다.</p>
  ),
  // The rerun button carries the pending state on its own.
  running: () => null,
  "request-error": ({ message }) => (
    <p className="text-destructive text-sm">{message}</p>
  ),
  "run-error": ({ message }) => <RunErrorView message={message} />,
  "llm-success": ({ score, reasoning }) => (
    <LlmResultView score={score} reasoning={reasoning} />
  ),
  "code-success": ({ scores }) => <CodeResultView scores={scores} />,
  "decision-success": ({ results }) => (
    <DecisionModelResultView results={results} />
  ),
};

function renderResult<Status extends TestResultPanelState["status"]>(
  status: Status,
  result: Extract<TestResultPanelState, { status: Status }>,
) {
  return RESULT_VIEWS[status](result);
}

function TestResultView({ result }: { result: TestResultPanelState }) {
  return renderResult(result.status, result);
}

export function TestResultPanelView({
  title,
  result,
  durationMs,
  estimatedCostUsd,
  rawOutput,
  rawOpen,
  onRawOpenChange,
  traceActions,
  rerunAction,
}: {
  title: TestResultPanelTitle;
  result: TestResultPanelState;
  durationMs: number | null;
  estimatedCostUsd: number | null;
  rawOutput: unknown | null;
  rawOpen: boolean;
  onRawOpenChange: (open: boolean) => void;
  traceActions: ReactNode;
  rerunAction: ReactNode;
}) {
  return (
    <div className="bg-card text-card-foreground flex min-h-0 flex-col overflow-hidden rounded-md border">
      <TestResultHeader
        title={title}
        durationMs={durationMs}
        estimatedCostUsd={estimatedCostUsd}
        rawOpen={rawOpen}
        onRawOpenChange={onRawOpenChange}
        traceActions={traceActions}
      />
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3">
        {rawOpen ? (
          <RawOutputView rawOutput={rawOutput} />
        ) : (
          <TestResultView result={result} />
        )}
        <div className="mt-4 self-start first:mt-0">{rerunAction}</div>
      </div>
    </div>
  );
}
