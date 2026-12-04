import {
  CODE_EVAL_COMPLETION_CONTRACT,
  type CodeEvalSourceCodeLanguage,
  type PythonCodeEvalCompletionName,
  type TypeScriptCodeEvalCompletionName,
} from "@/src/features/evals/utils/code-eval-template-starter-examples";

export type CodeEvalHoverDocs = Record<string, string>;

// ToolCall-only hover keys collide with everyday identifiers (`type Foo`, a
// local `index` or `id`), so the hover extension only documents them on
// actual property accesses. `name` stays word-keyed: it doubles as the Score
// property / keyword argument. Labels are identical across both languages.
export const PROPERTY_ACCESS_ONLY_HOVER_KEYS: ReadonlySet<string> = new Set(
  CODE_EVAL_COMPLETION_CONTRACT.TYPESCRIPT.toolCallProperties
    .map((property) => property.label)
    .filter((label) => label !== "name"),
);

const TYPESCRIPT_SCORE_DOC = `type Score =
  | (ScoreBase & { dataType: "NUMERIC"; value: number })
  | (ScoreBase & { dataType: "BOOLEAN"; value: boolean })
  | (ScoreBase & { dataType: "CATEGORICAL"; value: string })
  | (ScoreBase & { dataType: "TEXT"; value: string });

type ScoreBase = {
  name: string;
  comment?: string;
  configId?: string | null;
  metadata?: Record<string, unknown>;
}

TypeScript 평가자가 돌려주는 Langfuse 점수입니다.`;

const PYTHON_SCORE_DOC = `@dataclass
class Score:
    value: int | float | str | bool
    name: str
    data_type: str | None = None
    comment: str | None = None
    config_id: str | None = None
    metadata: dict[str, Any] | None = None

Python 평가자가 돌려주는 Langfuse 점수입니다.`;

const TYPESCRIPT_TOOL_CALL_DOC = `type ToolCall = {
  id: string;
  name: string;
  arguments: unknown;
  type: string;
  index: number;
}

Observation에 기록된 도구 호출입니다. 기록된 값이 올바른 JSON이면 arguments는 그 JSON을 읽은 객체입니다.`;

const PYTHON_TOOL_CALL_DOC = `@dataclass
class ToolCall:
    id: str = ""
    name: str = ""
    arguments: Any = None
    type: str = ""
    index: int = 0

Observation에 기록된 도구 호출입니다. 기록된 값이 올바른 JSON이면 arguments는 그 JSON을 읽은 객체입니다.`;

const TYPESCRIPT_CODE_EVAL_HOVER_DOCS = {
  evaluate: `function evaluate(ctx: EvaluationContext): EvaluationResult

조건에 맞는 Observation마다 Langfuse가 실행하는 TypeScript 함수입니다.`,
  ctx: `parameter ctx: EvaluationContext

Langfuse가 evaluate에 넘기는 TypeScript 값입니다.`,
  EvaluationContext: `type EvaluationContext = {
  observation: {
    input: any;
    output: any;
    metadata: any;
    toolCalls: ToolCall[];
  };
  experiment:
    | {
        itemExpectedOutput: any;
        itemMetadata: any;
      }
    | undefined;
}

Langfuse가 TypeScript 평가자에 넘기는 데이터입니다.`,
  observation: `property EvaluationContext.observation: {
  input: any;
  output: any;
  metadata: any;
  toolCalls: ToolCall[];
}

평가 대상으로 고른 Observation입니다.`,
  ToolCall: TYPESCRIPT_TOOL_CALL_DOC,
  toolCalls: `property observation.toolCalls: ToolCall[]

Observation에 기록된 도구 호출이며 모델이 부른 순서대로 있습니다.`,
  id: `property ToolCall.id: string

모델 제공자가 준 도구 호출 ID입니다.`,
  arguments: `property ToolCall.arguments: unknown

기록된 값이 올바른 JSON일 때 읽은 도구 인자입니다.`,
  type: `property ToolCall.type: string

기록된 도구 호출 종류입니다.`,
  index: `property ToolCall.index: number

모델 응답 안에서 도구 호출의 순서입니다.`,
  experiment: `property EvaluationContext.experiment?: {
  itemExpectedOutput: any;
  itemMetadata: any;
}

평가 실행 항목의 데이터입니다. 평가 실행에 평가자를 쓸 때만 있습니다.`,
  input: `property observation.input: any

Observation에 기록된 입력입니다.`,
  output: `property observation.output: any

Observation에 기록된 출력입니다.`,
  metadata: `property observation.metadata: any
property Score.metadata?: Record<string, unknown>

Observation에 기록되었거나 돌려준 점수와 함께 저장하는 덧붙인 정보입니다.`,
  itemExpectedOutput: `property experiment.itemExpectedOutput: any

평가 실행 항목의 기대 답입니다.`,
  itemMetadata: `property experiment.itemMetadata: any

평가 실행 항목의 덧붙인 정보입니다.`,
  EvaluationResult: `type EvaluationResult = {
  scores: Score[];
}

evaluate가 돌려주는 값입니다.`,
  Score: TYPESCRIPT_SCORE_DOC,
  scores: `property EvaluationResult.scores: Score[]

평가 대상 Observation에 만들 Langfuse 점수이며 하나 이상입니다.`,
  dataType: `property Score.dataType: "NUMERIC" | "BOOLEAN" | "CATEGORICAL" | "TEXT"

Langfuse 점수의 종류입니다.`,
  value: `property Score.value: number | string | boolean

점수 값입니다. 쓸 수 있는 값은 dataType에 따라 다릅니다. NUMERIC은 number, BOOLEAN은 boolean, CATEGORICAL과 TEXT는 string입니다.`,
  name: `property Score.name or ToolCall.name: string

점수 이름 또는 도구 호출이 부른 함수 이름입니다.`,
  comment: `property Score.comment?: string

점수와 함께 저장하는 이유나 설명입니다.`,
  configId: `property Score.configId?: string | null

점수에 붙일 점수 설정 ID입니다.`,
} satisfies CodeEvalHoverDocs &
  Record<TypeScriptCodeEvalCompletionName, string>;

const PYTHON_CODE_EVAL_HOVER_DOCS = {
  evaluate: `def evaluate(ctx: EvaluationContext) -> EvaluationResult

조건에 맞는 Observation마다 Langfuse가 실행하는 Python 함수입니다.`,
  ctx: `parameter ctx: EvaluationContext

Langfuse가 evaluate에 넘기는 Python dataclass 값입니다.`,
  Any: `typing.Any

Observation에 따라 종류가 달라지는 JSON 같은 값에 씁니다.`,
  dataclass: `dataclasses.dataclass

Python 평가자가 받고 돌려주는 클래스를 만들 때 씁니다.`,
  ObservationContext: `@dataclass
class ObservationContext:
    input: Any = None
    output: Any = None
    metadata: Any = None
    tool_calls: list[ToolCall] = field(default_factory=list)

평가 대상으로 고른 Observation입니다.`,
  ToolCall: PYTHON_TOOL_CALL_DOC,
  tool_calls: `property observation.tool_calls: list[ToolCall]

Observation에 기록된 도구 호출이며 모델이 부른 순서대로 있습니다. 기록된 값이 올바른 JSON이면 arguments는 그 JSON을 읽은 객체입니다.`,
  id: `property ToolCall.id: str

모델 제공자가 준 도구 호출 ID입니다.`,
  arguments: `property ToolCall.arguments: Any

기록된 값이 올바른 JSON일 때 읽은 도구 인자입니다.`,
  type: `property ToolCall.type: str

기록된 도구 호출 종류입니다.`,
  index: `property ToolCall.index: int

모델 응답 안에서 도구 호출의 순서입니다.`,
  ExperimentContext: `@dataclass
class ExperimentContext:
    item_expected_output: Any = None
    item_metadata: Any = None

평가 실행 항목의 데이터입니다. 평가 실행에 평가자를 쓸 때만 있습니다.`,
  EvaluationContext: `@dataclass
class EvaluationContext:
    observation: ObservationContext
    experiment: ExperimentContext | None = None

Langfuse가 Python 평가자에 넘기는 데이터입니다.`,
  EvaluationResult: `@dataclass
class EvaluationResult:
    scores: list[Score]

evaluate가 돌려주는 값입니다.`,
  Score: PYTHON_SCORE_DOC,
  observation: `property ctx.observation: ObservationContext

평가 대상으로 고른 Observation입니다.`,
  experiment: `property ctx.experiment: ExperimentContext | None

평가 실행 항목의 데이터입니다. 평가 실행에 평가자를 쓸 때만 있습니다.`,
  input: `property observation.input: Any

Observation에 기록된 입력입니다.`,
  output: `property observation.output: Any

Observation에 기록된 출력입니다.`,
  metadata: `property observation.metadata or score.metadata

Observation의 덧붙인 정보는 평가자에 넘어옵니다. 점수의 덧붙인 정보에는 돌려주는 점수의 자세한 내용을 담습니다.`,
  item_expected_output: `property experiment.item_expected_output: Any

평가 실행 항목의 기대 답입니다.`,
  item_metadata: `property experiment.item_metadata: Any

평가 실행 항목의 덧붙인 정보입니다.`,
  scores: `property result.scores: list[Score]

평가 대상 Observation에 만들 Langfuse 점수이며 하나 이상입니다.`,
  data_type: `property score.data_type: str | None

Langfuse 점수의 종류입니다. NUMERIC, BOOLEAN, CATEGORICAL, TEXT 중 하나를 쓰세요.`,
  value: `property score.value: int | float | str | bool

점수 값입니다. 쓸 수 있는 값은 data_type에 따라 다릅니다. NUMERIC은 숫자, BOOLEAN은 참 · 거짓, CATEGORICAL과 TEXT는 문자열입니다.`,
  name: `property score.name or ToolCall.name: str

점수 이름 또는 도구 호출이 부른 함수 이름입니다.`,
  comment: `property score.comment: str | None

점수와 함께 저장하는 이유나 설명입니다.`,
  config_id: `property score.config_id: str | None

점수에 붙일 점수 설정 ID입니다.`,
} satisfies CodeEvalHoverDocs & Record<PythonCodeEvalCompletionName, string>;

export function getCodeEvalHoverDocs(
  sourceCodeLanguage: CodeEvalSourceCodeLanguage,
): CodeEvalHoverDocs {
  return sourceCodeLanguage === "PYTHON"
    ? PYTHON_CODE_EVAL_HOVER_DOCS
    : TYPESCRIPT_CODE_EVAL_HOVER_DOCS;
}
