/* eslint-disable no-nested-ternary */
// Field registry — the single source of truth for autocomplete, validation,
// operator choice, and lowering into the flat Langfuse `FilterState`.
//
// Events field ids and kinds come from the shared events predicate source
// (`eventsPredicateSource`, packages/shared/src/query-ast/sources.ts); each
// row here adds only the bar's grammar on top. The registry only
// expresses what the existing events tRPC contract accepts today — the
// adapter never emits a filter shape the sidebar could not produce.
//
// Sync modes:
//   exactOption — option-backed column; '=' lowers to stringOptions any-of
//   arrayOption — array column (traceTags, toolNames); supports all-of
//   textSearch  — plain text/number/datetime column; '=' lowers to contains
//
// `syncMode` drives the LOWERING shape; `suggestObservedValues` drives the
// AUTOCOMPLETE picker independently — `id`/`name` are textSearch (so `id:abc`
// is a substring search) yet keep their observed-value picker.

import { columnDisplayName } from "@/src/features/filters/lib/filterDisplayLabels";
import {
  eventsPredicateSource,
  eventsTableCols,
  type ColumnDefinition,
  type FilterState,
  type PredicateSource,
  type SingleValueOption,
  type TracingSearchType,
} from "@langfuse/shared";

import type { CompareOp } from "./ast";
import { quoteIfNeeded, unquote } from "./quoting";

type FieldKind = "text" | "number" | "datetime" | "boolean";
type SyncMode = "exactOption" | "arrayOption" | "textSearch";

export type FieldDef = {
  /** Canonical query field id; defaults to the FilterState column unless
   * `filterColumn` maps a display-oriented field to canonical storage. */
  id: string;
  /** Lowercase aliases accepted by the grammar (canonical id always works too). */
  aliases: string[];
  kind: FieldKind;
  syncMode: SyncMode;
  /** Human name, used as the subject of a token's explanation ("Total cost is
   *  above $0.5") — the canonical id is camelCase and does not read as prose.
   *  On a `boolean` field this is the whole affirmative phrase instead ("Is
   *  root observation"), since such a token is a yes/no statement, not a
   *  subject with a value. */
  label: string;
  /** Boolean fields only: the phrase for the false case ("Is not root
   *  observation") — English negates these irregularly (is not / has no). */
  negatedLabel?: string;
  description: string;
  detail?: string;
  /** Display unit for numeric suggestion labels (filter-config units). */
  unit?: string;
  /** Column can be unset in the dataset — `has:`/`-has:` (null checks) apply. */
  nullable?: boolean;
  /**
   * Offer the observed-value picker in autocomplete even when `syncMode` is
   * `textSearch` (which otherwise has no value list). Lets `id`/`name` search
   * as substring while still suggesting existing values. Implied for
   * `exactOption`; only set this on `textSearch` fields that should suggest.
   */
  suggestObservedValues?: boolean;
  /** Preserve exact selections in the owning categorical facet's filter shape. */
  exactMatchUsesOptions?: boolean;
  /** Canonical FilterState column emitted for this display-oriented field. */
  filterColumn?: string;
  /** Display/query value → canonical FilterState value for labeled options. */
  filterValueByDisplayValue?: ReadonlyMap<string, string>;
  /** Canonical FilterState value → display/query value for labeled options. */
  displayValueByFilterValue?: ReadonlyMap<string, string>;
  /** Nullable-only columns participate in `has:` but are not direct filters. */
  directFilter?: boolean;
  operators?: readonly CompareOp[];
  negatedOperators?: readonly CompareOp[];
  /** Insert an explicit exact match when selecting a suggested value. */
  exactSuggestions?: boolean;
};

export type SearchScope = {
  searchType: readonly TracingSearchType[];
  label: string;
  description: string;
};

export type FilterTargeting = {
  defaultTarget: string;
  /** Meaning of targetless persisted filters, before target-aware editing. */
  legacyDefaultTarget?: string;
  targets: readonly {
    id: string;
    label: string;
    displayLabel?: string;
    keyword?: boolean;
    textClassName?: string;
  }[];
  supports: (field: FieldRef) => boolean;
  scoreTypesError?: string;
};

export type FieldRegistry = {
  id:
    | "events"
    | "evaluationRules"
    | "evaluatorSamples"
    | "ruleSamples"
    | "sessions"
    | "sessionTraces"
    | "scores"
    | "experiments"
    | "users"
    | "traces"
    | "observations"
    | "evaluatorsList"
    | "evaluationRulesList"
    | "legacyEvaluators"
    | "evalLogs"
    | "prompts"
    | "skills"
    | "topics"
    | "monitors"
    | "gatewayModels"
    | "experimentItems"
    | "datasetItems";
  defaultSearchType: readonly TracingSearchType[];
  searchScopes: Readonly<Record<string, SearchScope>>;
  fields: readonly FieldDef[];
  columns: readonly ColumnDefinition[];
  /** The shared predicate source the lowered filters are read against; null
   *  on views without one, whose lowerings carry no predicate. */
  predicateSource: PredicateSource | null;
  allowFreeText: boolean;
  allowPresence?: boolean;
  targeting?: FilterTargeting;
  /** View-specific backend constraints beyond individual column operators. */
  filterStateErrors?: (filters: FilterState) => readonly string[];
  /** Whether this view exposes metadata.<key> filters. */
  metadata: boolean;
  /**
   * Whether `metadata.<key>:>n` (and `<`, `>=`, `<=`) lower to numeric
   * `numberObject` filters. Only for views whose server compiles filters
   * through the events predicate source; legacy filter paths reject
   * `numberObject` on metadata. Applies to the `metadata.` root only, not to
   * `metadataNamespaces`.
   */
  numericMetadata: boolean;
  /** Additional metadata roots mapped to their backend FilterState columns. */
  metadataNamespaces?: Readonly<Record<string, string>>;
  /** Keyed option roots (`topics.<facet>:<value>`) mapped to categoryOptions columns. */
  keyedOptionNamespaces?: Readonly<Record<string, string>>;
  scores: boolean;
  /** Trace-level `traceScores.<name>` paths. Views whose backend has no
   *  trace-score columns (sessions) keep observation scores without them. */
  traceScores: boolean;
  /** Field a bare word searches on a view with no full-text lane. Sessions has
   *  no searchQuery, but `id contains` is its most-applied filter by far, so a
   *  bare word means that instead of being rejected. Null = reject. */
  defaultTextField: string | null;
  /**
   * What a bare word matches, phrased for the hint and the scope list
   * ("ID, 이름, 입력, 출력"). Written per view because the registry
   * cannot see it: `searchQuery` lowers to a column list the BACKEND picks,
   * and the users query narrows that list to `user_id` while keeping the same
   * field catalog. Null drops the clause rather than guessing — vague beats
   * naming columns a view does not search.
   */
  freeTextScopeLabel: string | null;
  /** Placeholder examples. Written per view, never derived from field ids: the
   *  events examples advertise `latency:`/`level:` on a view that has neither. */
  searchExamples: readonly string[];
  searchPlaceholder?: string;
  /**
   * Field id used in the `has:` hint. Written per view like `searchExamples`:
   * deriving it (e.g. "first nullable field") silently rewrites the hint
   * whenever the field order changes. Null falls back to the first nullable.
   */
  hasExample: string | null;
  /**
   * Offer the project's recent searches on the empty bar. Off by default: the
   * store is per PROJECT, not per view, so a view opts in and only the recents
   * that are valid against its own registry are offered.
   */
  recentSearches: boolean;
  /**
   * Whether this view has its OWN branch in `buildFilterSystemPrompt`. False
   * hides Ask AI: the fallback prompt is the events one — events prose, events
   * worked examples — so a view without its own branch would be handed a
   * correct field catalog wrapped in instructions steering the model at columns
   * it does not have. Write the branch, then flip this.
   */
  aiFilterPrompt: boolean;
  aiContextFields: readonly AIContextField[];
  resolveField: (name: string) => FieldRef | null;
  nullableFields: () => readonly FieldDef[];
  /** Ids of `nullableFields`, precomputed for per-keystroke validation. */
  nullableFieldIds: ReadonlySet<string>;
  isDanglingDotPrefix: (value: string) => boolean;
  columnIdOf: (column: string) => string | null;
};

export type AIContextField = {
  /** Key in the observed filter-options payload. */
  observedOptionsKey: string;
  /** Human-readable field description rendered into the AI prompt context. */
  promptLabel: string;
};

export type FieldOverlay = Partial<
  Omit<
    FieldDef,
    "id" | "kind" | "label" | "description" | "exactMatchUsesOptions"
  >
> & {
  label?: string;
  description?: string;
};

/** `number`, `datetime` and `boolean` columns keep their type as kind; every other column is `text`. */
function fieldKindOf(type: ColumnDefinition["type"]): FieldKind {
  return type === "number" || type === "datetime" || type === "boolean"
    ? type
    : "text";
}

export function fieldRegistryFromColumns(
  columns: readonly ColumnDefinition[],
  overlay: {
    id: FieldRegistry["id"];
    fields?: Readonly<Record<string, FieldOverlay>>;
    metadata?: boolean;
    metadataNamespaces?: Readonly<Record<string, string>>;
    scores?: boolean;
    /** Defaults to `scores`. */
    traceScores?: boolean;
    allowFreeText?: boolean;
    allowPresence?: boolean;
    defaultSearchType?: readonly TracingSearchType[];
    searchScopes?: Readonly<Record<string, SearchScope>>;
    filterStateErrors?: (filters: FilterState) => readonly string[];
    defaultTextField?: string;
    freeTextScopeLabel?: string;
    searchExamples?: readonly string[];
    searchPlaceholder?: string;
    hasExample?: string;
    recentSearches?: boolean;
    aiFilterPrompt?: boolean;
    aiContextFields?: readonly AIContextField[];
  },
): FieldRegistry {
  const scores = overlay.scores ?? false;
  const fields = columns
    // `*Object` columns and the categorical score column are keyed dot-paths
    // (`metadata.<key>`, `scores.<name>`), never plain fields — a derived
    // `score_categories` field would lower to a keyless categoryOptions filter
    // the backend cannot answer. That holds whether or not this view exposes
    // the `scores.` namespace: a view whose sidebar owns score filters still
    // has the column in its facets, and it is sidebar-only, not a bare field.
    // They stay in `columns` so the reverse adapter still resolves them.
    .filter(
      (column) =>
        !column.type.endsWith("Object") && !isKeyedScoreColumn(column.id),
    )
    .map((column): FieldDef => {
      const fieldOverlay = overlay.fields?.[column.id];
      const kind = fieldKindOf(column.type);
      const syncMode: SyncMode =
        column.type === "stringOptions" || column.type === "categoryOptions"
          ? "exactOption"
          : column.type === "arrayOptions"
            ? "arrayOption"
            : "textSearch";
      return {
        id: column.id,
        aliases: fieldOverlay?.aliases ?? column.aliases ?? [],
        kind,
        syncMode: fieldOverlay?.syncMode ?? syncMode,
        exactMatchUsesOptions: column.type === "stringOptions",
        label: fieldOverlay?.label ?? columnDisplayName(column.name),
        description: fieldOverlay?.description ?? column.name,
        detail:
          fieldOverlay?.detail ??
          (fieldOverlay?.description === undefined
            ? columnDisplayName(column.name)
            : undefined),
        nullable: column.nullable,
        directFilter: column.type !== "null",
        suggestObservedValues: fieldOverlay?.suggestObservedValues,
        filterColumn: fieldOverlay?.filterColumn,
        filterValueByDisplayValue: fieldOverlay?.filterValueByDisplayValue,
        displayValueByFilterValue: fieldOverlay?.displayValueByFilterValue,
        unit: fieldOverlay?.unit,
        negatedLabel: fieldOverlay?.negatedLabel,
        operators: fieldOverlay?.operators,
        negatedOperators: fieldOverlay?.negatedOperators,
        exactSuggestions: fieldOverlay?.exactSuggestions,
      };
    });

  return createFieldRegistry({
    id: overlay.id,
    fields,
    columns,
    metadata: overlay.metadata ?? false,
    metadataNamespaces: overlay.metadataNamespaces,
    scores,
    traceScores: overlay.traceScores ?? scores,
    allowFreeText: overlay.allowFreeText ?? true,
    allowPresence: overlay.allowPresence,
    defaultSearchType: overlay.defaultSearchType,
    searchScopes: overlay.searchScopes,
    filterStateErrors: overlay.filterStateErrors,
    defaultTextField: overlay.defaultTextField ?? null,
    freeTextScopeLabel: overlay.freeTextScopeLabel ?? null,
    searchExamples: overlay.searchExamples ?? [],
    searchPlaceholder: overlay.searchPlaceholder,
    hasExample: overlay.hasExample ?? null,
    recentSearches: overlay.recentSearches ?? false,
    aiFilterPrompt: overlay.aiFilterPrompt ?? false,
    aiContextFields: overlay.aiContextFields ?? [],
  });
}

/**
 * `registry` plus fields for `columns`, for a view built on another view's
 * grammar. `numericMetadata` is not inherited: the extended view's server
 * (evaluator filters) may still reject numeric metadata filters.
 */
export function extendFieldRegistryWithColumns(
  registry: FieldRegistry,
  columns: readonly ColumnDefinition[],
  fieldOverlays?: Readonly<Record<string, FieldOverlay>>,
): FieldRegistry {
  const addedFields = fieldRegistryFromColumns(columns, {
    id: registry.id,
    fields: fieldOverlays,
  }).fields;

  return createFieldRegistry({
    id: registry.id,
    fields: [...registry.fields, ...addedFields],
    columns: [...registry.columns, ...columns],
    predicateSource: registry.predicateSource,
    metadata: registry.metadata,
    metadataNamespaces: registry.metadataNamespaces,
    keyedOptionNamespaces: registry.keyedOptionNamespaces,
    scores: registry.scores,
    traceScores: registry.traceScores,
    allowFreeText: registry.allowFreeText,
    allowPresence: registry.allowPresence,
    defaultSearchType: registry.defaultSearchType,
    searchScopes: registry.searchScopes,
    filterStateErrors: registry.filterStateErrors,
    targeting: registry.targeting,
    defaultTextField: registry.defaultTextField,
    freeTextScopeLabel: registry.freeTextScopeLabel,
    searchExamples: registry.searchExamples,
    hasExample: registry.hasExample,
    recentSearches: registry.recentSearches,
    aiFilterPrompt: registry.aiFilterPrompt,
    aiContextFields: registry.aiContextFields,
  });
}

/** `registry` with labeled options on `fieldId`; same view, same grammar. */
export function withFieldOptions(
  registry: FieldRegistry,
  fieldId: string,
  options: readonly SingleValueOption[],
): FieldRegistry {
  const filterValueByDisplayValue = new Map(
    options.map((option) => [
      option.displayValue ?? option.value,
      option.value,
    ]),
  );
  const displayValueByFilterValue = new Map(
    options.map((option) => [
      option.value,
      option.displayValue ?? option.value,
    ]),
  );
  return createFieldRegistry({
    id: registry.id,
    fields: registry.fields.map((field) =>
      field.id === fieldId
        ? {
            ...field,
            filterValueByDisplayValue,
            displayValueByFilterValue,
          }
        : field,
    ),
    columns: registry.columns,
    predicateSource: registry.predicateSource,
    metadata: registry.metadata,
    numericMetadata: registry.numericMetadata,
    metadataNamespaces: registry.metadataNamespaces,
    keyedOptionNamespaces: registry.keyedOptionNamespaces,
    scores: registry.scores,
    traceScores: registry.traceScores,
    allowFreeText: registry.allowFreeText,
    allowPresence: registry.allowPresence,
    defaultSearchType: registry.defaultSearchType,
    searchScopes: registry.searchScopes,
    filterStateErrors: registry.filterStateErrors,
    targeting: registry.targeting,
    defaultTextField: registry.defaultTextField,
    freeTextScopeLabel: registry.freeTextScopeLabel,
    searchExamples: registry.searchExamples,
    hasExample: registry.hasExample,
    recentSearches: registry.recentSearches,
    aiFilterPrompt: registry.aiFilterPrompt,
    aiContextFields: registry.aiContextFields,
  });
}

// The bar's grammar per events field it exposes, keyed by the field's id in
// `eventsPredicateSource`, in suggestion order. The source supplies `kind`.
// prettier-ignore
const EVENTS_FIELD_ROWS: Record<string, Omit<FieldDef, "id" | "kind">> = {
  id: { aliases: ["spanid", "span_id", "observationid", "observation_id"], syncMode: "textSearch", suggestObservedValues: true, label: "Observation ID", description: "Observation/span identifier", detail: "Observation · span의 ID" },
  traceId: { aliases: ["traceid", "trace_id"], syncMode: "textSearch", label: "Trace ID", description: "Trace identifier", detail: "Trace의 ID" },
  name: { aliases: [], syncMode: "textSearch", suggestObservedValues: true, exactMatchUsesOptions: true, label: "이름", description: "Observation name", detail: "Observation 이름", nullable: true },
  traceName: { aliases: ["tracename", "trace_name"], syncMode: "exactOption", label: "Trace 이름", description: "Trace name", detail: "Trace 이름", nullable: true },
  type: { aliases: [], syncMode: "exactOption", label: "종류", description: "Observation type", detail: "Observation 종류" },
  environment: { aliases: ["env"], syncMode: "exactOption", label: "환경", description: "Environment", detail: "환경", nullable: true },
  ingestionApiKey: { aliases: ["ingestionapikey", "ingestion_api_key", "apikey", "api_key", "publickey", "public_key"], syncMode: "exactOption", label: "받은 API 키", description: "Public ingestion API key", detail: "자료를 보낸 공개 API 키" },
  ingestionSdkName: { aliases: ["ingestionsdkname", "ingestion_sdk_name", "sdkname", "sdk_name"], syncMode: "exactOption", label: "받은 SDK 이름", description: "Ingestion SDK name", detail: "자료를 보낸 SDK의 이름" },
  ingestionSdkVersion: { aliases: ["ingestionsdkversion", "ingestion_sdk_version", "sdkversion", "sdk_version"], syncMode: "exactOption", label: "받은 SDK 버전", description: "Ingestion SDK version", detail: "자료를 보낸 SDK의 버전" },
  ingestionSource: { aliases: ["ingestionsource", "ingestion_source", "source"], syncMode: "exactOption", label: "받은 곳", description: "Ingestion source (API or OTel path)", detail: "자료를 받은 곳(API 또는 OTel 경로)" },
  userId: { aliases: ["userid", "user_id", "user"], syncMode: "exactOption", label: "사용자 ID", description: "Trace user id", detail: "Trace의 사용자 ID", nullable: true },
  sessionId: { aliases: ["sessionid", "session_id", "session"], syncMode: "exactOption", label: "Session ID", description: "Trace session id", detail: "Trace의 Session ID", nullable: true },
  level: { aliases: [], syncMode: "exactOption", label: "상태", description: "Observation status", detail: "Observation 상태" },
  statusMessage: { aliases: ["statusmessage", "status_message", "status"], syncMode: "textSearch", label: "상태 글", description: "Status message", detail: "상태 글", nullable: true },
  modelId: { aliases: ["modelid", "model_id"], syncMode: "exactOption", label: "모델 ID", description: "Internal model id", detail: "안에서 쓰는 모델 ID", nullable: true },
  providedModelName: { aliases: ["providedmodelname", "provided_model_name", "model"], syncMode: "exactOption", label: "모델 이름", description: "Provided model name", detail: "보낸 모델 이름", nullable: true },
  promptName: { aliases: ["promptname", "prompt_name", "prompt"], syncMode: "exactOption", label: "Prompt 이름", description: "Prompt name", detail: "Prompt 이름", nullable: true },
  promptVersion: { aliases: ["promptversion", "prompt_version"], syncMode: "textSearch", label: "Prompt 버전", description: "Prompt version", detail: "Prompt 버전", nullable: true },
  startTime: { aliases: ["starttime", "start_time"], syncMode: "textSearch", label: "시작 시간", description: "Observation start time", detail: "Observation 시작 시간" },
  endTime: { aliases: ["endtime", "end_time"], syncMode: "textSearch", label: "끝난 시간", description: "Observation end time", detail: "Observation이 끝난 시간", nullable: true },
  latency: { aliases: [], syncMode: "textSearch", label: "걸린 시간", description: "Observation latency in seconds", detail: "Observation이 걸린 시간(초)", unit: "s", nullable: true },
  timeToFirstToken: { aliases: ["timetofirsttoken", "time_to_first_token", "ttft"], syncMode: "textSearch", label: "첫 Token까지 시간", description: "Time to first token in seconds", detail: "첫 Token까지 걸린 시간(초)", unit: "s", nullable: true },
  tokensPerSecond: { aliases: ["tokenspersecond", "tokens_per_second", "tps"], syncMode: "textSearch", label: "초당 Token", description: "Output tokens per second", detail: "초당 출력 Token", unit: "tok/s", nullable: true },
  inputTokens: { aliases: ["inputtokens", "input_tokens"], syncMode: "textSearch", label: "입력 Token 수", description: "Input token count", detail: "입력 Token 수", nullable: true },
  cachedInputTokens: { aliases: ["cachedinputtokens", "cached_input_tokens", "cachedtokens", "cached_tokens"], syncMode: "textSearch", label: "캐시 입력 Token 수", description: "Cache-read input token count", detail: "캐시에서 읽은 입력 Token 수", nullable: true },
  outputTokens: { aliases: ["outputtokens", "output_tokens"], syncMode: "textSearch", label: "출력 Token 수", description: "Output token count", detail: "출력 Token 수", nullable: true },
  totalTokens: { aliases: ["totaltokens", "total_tokens", "tokens"], syncMode: "textSearch", label: "전체 Token 수", description: "Total token count", detail: "전체 Token 수", nullable: true },
  inputCost: { aliases: ["inputcost", "input_cost"], syncMode: "textSearch", label: "입력 비용", description: "Input cost in USD", detail: "입력 비용(USD)", unit: "$", nullable: true },
  cachedInputCost: { aliases: ["cachedinputcost", "cached_input_cost", "cachedcost", "cached_cost"], syncMode: "textSearch", label: "캐시 입력 비용", description: "Cache-read input cost in USD", detail: "캐시에서 읽은 입력 비용(USD)", unit: "$", nullable: true },
  outputCost: { aliases: ["outputcost", "output_cost"], syncMode: "textSearch", label: "출력 비용", description: "Output cost in USD", detail: "출력 비용(USD)", unit: "$", nullable: true },
  totalCost: { aliases: ["totalcost", "total_cost", "cost"], syncMode: "textSearch", label: "전체 비용", description: "Total cost in USD", detail: "전체 비용(USD)", unit: "$", nullable: true },
  version: { aliases: [], syncMode: "exactOption", label: "버전", description: "Version tag", detail: "버전 태그", nullable: true },
  release: { aliases: [], syncMode: "exactOption", label: "릴리스", description: "Release tag", detail: "릴리스 태그", nullable: true },
  traceTags: { aliases: ["tracetags", "trace_tags", "tags", "tag"], syncMode: "arrayOption", label: "Trace 태그", description: "Trace tags", detail: "Trace 태그" },
  isRootObservation: { aliases: ["isrootobservation", "is_root_observation", "root"], syncMode: "textSearch", label: "맨 위 Observation임", negatedLabel: "맨 위 Observation이 아님", description: "Whether the observation is a trace root", detail: "Trace의 맨 위 Observation인지" },
  hasParentObservation: { aliases: ["hasparentobservation", "has_parent_observation"], syncMode: "textSearch", label: "위 Observation이 있음", negatedLabel: "위 Observation이 없음", description: "Whether the observation has a parent (inverse of root)", detail: "위 Observation이 있는지(맨 위의 반대)" },
  hasInput: { aliases: ["hasinput", "has_input"], syncMode: "textSearch", label: "입력이 있음", negatedLabel: "입력이 없음", description: "Whether the observation has input", detail: "Observation에 입력이 있는지" },
  hasOutput: { aliases: ["hasoutput", "has_output"], syncMode: "textSearch", label: "출력이 있음", negatedLabel: "출력이 없음", description: "Whether the observation has output", detail: "Observation에 출력이 있는지" },
  toolNames: { aliases: ["toolnames", "tool_names"], syncMode: "arrayOption", label: "쓸 수 있는 도구", description: "Available tool names", detail: "쓸 수 있는 도구 이름", nullable: true },
  calledToolNames: { aliases: ["calledtoolnames", "called_tool_names", "calledtools", "called_tools"], syncMode: "arrayOption", label: "부른 도구", description: "Called tool names", detail: "부른 도구 이름", nullable: true },
  skillNamesAvailable: { aliases: ["availableSkills", "available_skills"], syncMode: "arrayOption", label: "쓸 수 있는 스킬", description: "Available skill names", detail: "쓸 수 있는 스킬 이름" },
  skillsNamesLoaded: { aliases: ["loadedSkills", "loaded_skills"], syncMode: "arrayOption", label: "불러온 스킬", description: "Loaded skill names", detail: "불러온 스킬 이름" },
  toolDefinitions: { aliases: ["tooldefinitions", "tool_definitions"], syncMode: "textSearch", label: "쓸 수 있는 도구 수", description: "Available tool count", detail: "쓸 수 있는 도구 수", nullable: true },
  toolCalls: { aliases: ["toolcalls", "tool_calls"], syncMode: "textSearch", label: "도구 호출 수", description: "Tool call count", detail: "도구 호출 수", nullable: true },
  commentCount: { aliases: ["commentcount", "comment_count"], syncMode: "textSearch", label: "의견 수", description: "Comment count", detail: "의견 수" },
  commentContent: { aliases: ["commentcontent", "comment_content", "comment"], syncMode: "textSearch", label: "의견 내용", description: "Comment text", detail: "의견 내용", nullable: true },
  experimentDatasetId: { aliases: ["experimentdatasetid", "experiment_dataset_id", "dataset"], syncMode: "exactOption", label: "평가 실행의 데이터셋 ID", description: "Experiment dataset identifier", detail: "평가 실행의 데이터셋 ID", nullable: true },
  experimentId: { aliases: ["experimentid", "experiment_id"], syncMode: "exactOption", label: "평가 실행 ID", description: "Experiment identifier", detail: "평가 실행 ID", nullable: true },
  isExperimentItemRootSpan: { aliases: ["isexperimentitemrootspan", "is_experiment_item_root_span", "experimentroot"], syncMode: "textSearch", label: "평가 실행 항목의 맨 위 span임", negatedLabel: "평가 실행 항목의 맨 위 span이 아님", description: "Whether the observation is the root span for an experiment item", detail: "평가 실행 항목의 맨 위 span인지" },
  experimentName: { aliases: ["experimentname", "experiment_name", "experiment"], syncMode: "exactOption", label: "평가 실행 이름", description: "Experiment name", detail: "평가 실행 이름", nullable: true },
  input: { aliases: [], syncMode: "textSearch", label: "입력", description: "Observation input", detail: "Observation 입력", nullable: true },
  output: { aliases: [], syncMode: "textSearch", label: "출력", description: "Observation output", detail: "Observation 출력", nullable: true },
};

/**
 * The `eventsPredicateSource` field with this id. Throws at load when there is
 * none, so every events field the bar lowers is a predicate field.
 */
function eventsSourceField(id: string) {
  const field = eventsPredicateSource.fields.find((f) => f.id === id);
  if (!field) {
    throw new Error(
      `Search-bar field "${id}" is not an events predicate field`,
    );
  }
  return field;
}

/** The bar's events fields: each row joined with its `eventsPredicateSource` field. */
export const FIELDS: FieldDef[] = Object.entries(EVENTS_FIELD_ROWS).map(
  ([id, row]) => ({
    id,
    kind: fieldKindOf(eventsSourceField(id).type),
    ...row,
  }),
);

const METADATA_PREFIX = "metadata.";

// Score dot-paths. Lowercased prefixes accepted by the grammar; the
// canonical spellings are `scores.<name>` and `traceScores.<name>`.
const SCORE_PREFIXES = ["scores.", "score."];
const TRACE_SCORE_PREFIXES = ["tracescores.", "trace_scores.", "tracescore."];

// Presence checks lower to null filters. Compatibility `in:` and declared
// search scopes select the backend search lane without adding column filters.
const HAS_KEY = "has";

/** Langfuse score filter columns (filter by score NAME via key-value ops). */
export const SCORE_COLUMNS = {
  observation: {
    numeric: "scores_avg",
    categorical: "score_categories",
    boolean: "score_booleans",
  },
  trace: {
    numeric: "trace_scores_avg",
    categorical: "trace_score_categories",
    boolean: "trace_score_booleans",
  },
} as const;

const KEYED_SCORE_COLUMNS: ReadonlySet<string> = new Set([
  ...Object.values(SCORE_COLUMNS.observation),
  ...Object.values(SCORE_COLUMNS.trace),
]);

function isKeyedScoreColumn(column: string): boolean {
  return KEYED_SCORE_COLUMNS.has(column);
}

export type FieldRef =
  | { type: "field"; field: FieldDef }
  | { type: "searchScope"; id: string; scope: SearchScope }
  | {
      type: "metadata";
      key: string;
      namespace?: string;
      column?: string;
      /** The registry's `numericMetadata`, on the `metadata.` root. */
      numeric?: boolean;
    }
  | { type: "scores"; key: string; level: "observation" | "trace" }
  | { type: "keyedOptions"; key: string; namespace: string; column: string }
  | { type: "pseudo"; id: typeof HAS_KEY | "in" };

/**
 * Assembles a registry from field defs that already exist. `fieldRegistryFromColumns`
 * derives its defs from `ColumnDefinition.type`, which is right for a view with no
 * grammar of its own — but a view that narrows ANOTHER view's grammar must reuse that
 * view's defs verbatim. Deriving them again would silently re-decide `syncMode` from
 * the column type and give the same field a different meaning on the two bars
 * (`name:checkout` an exact match on one, a substring on the other).
 */
export function createFieldRegistry({
  id,
  fields,
  columns,
  predicateSource = null,
  metadata,
  numericMetadata = false,
  metadataNamespaces,
  keyedOptionNamespaces,
  scores,
  traceScores,
  allowFreeText,
  allowPresence,
  defaultSearchType = ["id", "content"],
  searchScopes = {},
  filterStateErrors,
  targeting,
  defaultTextField,
  freeTextScopeLabel,
  searchExamples,
  searchPlaceholder,
  hasExample,
  recentSearches,
  aiFilterPrompt,
  aiContextFields,
}: {
  id: FieldRegistry["id"];
  fields: readonly FieldDef[];
  columns: readonly ColumnDefinition[];
  predicateSource?: PredicateSource | null;
  metadata: boolean;
  numericMetadata?: boolean;
  metadataNamespaces?: Readonly<Record<string, string>>;
  keyedOptionNamespaces?: Readonly<Record<string, string>>;
  scores: boolean;
  traceScores: boolean;
  allowFreeText: boolean;
  allowPresence?: boolean;
  defaultSearchType?: readonly TracingSearchType[];
  searchScopes?: Readonly<Record<string, SearchScope>>;
  targeting?: FilterTargeting;
  /** View-specific backend constraints beyond individual column operators. */
  filterStateErrors?: (filters: FilterState) => readonly string[];
  defaultTextField: string | null;
  freeTextScopeLabel: string | null;
  searchExamples: readonly string[];
  searchPlaceholder?: string;
  hasExample: string | null;
  recentSearches: boolean;
  aiFilterPrompt: boolean;
  aiContextFields: readonly AIContextField[];
}): FieldRegistry {
  const byName = new Map<string, FieldDef>();
  for (const field of fields) {
    byName.set(field.id.toLowerCase(), field);
    for (const alias of field.aliases) byName.set(alias.toLowerCase(), field);
  }
  const nullable = fields.filter((field) => field.nullable === true);
  const columnIds = new Map<string, string>();
  for (const column of columns) {
    columnIds.set(column.id.toLowerCase(), column.id);
    columnIds.set(column.name.toLowerCase(), column.id);
    for (const alias of column.aliases ?? []) {
      columnIds.set(alias.toLowerCase(), column.id);
    }
  }
  for (const field of fields) {
    if (field.filterColumn) {
      columnIds.set(field.filterColumn.toLowerCase(), field.id);
    }
  }

  const registry: FieldRegistry = {
    id,
    fields,
    columns,
    predicateSource,
    allowFreeText,
    allowPresence,
    defaultSearchType,
    searchScopes,
    filterStateErrors,
    targeting,
    metadata,
    numericMetadata,
    metadataNamespaces,
    keyedOptionNamespaces,
    scores,
    traceScores,
    defaultTextField,
    freeTextScopeLabel,
    searchExamples,
    searchPlaceholder,
    hasExample,
    recentSearches,
    aiFilterPrompt,
    aiContextFields,
    resolveField: (name) => resolveFromRegistry(name, registry, byName),
    nullableFields: () => nullable,
    nullableFieldIds: new Set(nullable.map((field) => field.id)),
    isDanglingDotPrefix: (value) => {
      const lower = value.toLowerCase();
      return (
        (metadata && lower === METADATA_PREFIX) ||
        Object.keys({ ...metadataNamespaces, ...keyedOptionNamespaces }).some(
          (name) => lower === `${name.toLowerCase()}.`,
        ) ||
        (scores && SCORE_PREFIXES.includes(lower)) ||
        (traceScores && TRACE_SCORE_PREFIXES.includes(lower))
      );
    },
    columnIdOf: (column) => columnIds.get(column.toLowerCase()) ?? null,
  };
  return registry;
}

export const EVENTS_FIELD_REGISTRY = createFieldRegistry({
  id: "events",
  fields: FIELDS,
  columns: eventsTableCols,
  predicateSource: eventsPredicateSource,
  metadata: true,
  numericMetadata: true,
  scores: true,
  traceScores: true,
  allowFreeText: true,
  searchScopes: {
    content: {
      searchType: ["content"],
      label: "내용",
      description: "입력과 출력에서만 찾기",
    },
    all: {
      searchType: ["id", "content"],
      label: "모든 필드",
      description: "ID, 이름, 입력, 출력에서 찾기",
    },
  },
  defaultTextField: null,
  freeTextScopeLabel: "ID, 이름, 입력, 출력",
  searchExamples: [
    "level:ERROR",
    "-env:dev",
    "latency:>2",
    "scores.accuracy:>0.8",
  ],
  hasExample: "endTime",
  recentSearches: true,
  aiFilterPrompt: true,
  aiContextFields: [
    { observedOptionsKey: "type", promptLabel: "type" },
    { observedOptionsKey: "level", promptLabel: "level" },
    { observedOptionsKey: "environment", promptLabel: "environment" },
    { observedOptionsKey: "traceName", promptLabel: "traceName" },
    { observedOptionsKey: "name", promptLabel: "name" },
    { observedOptionsKey: "traceTags", promptLabel: "traceTags (tags)" },
    {
      observedOptionsKey: "providedModelName",
      promptLabel: "providedModelName (model)",
    },
    { observedOptionsKey: "promptName", promptLabel: "promptName" },
    {
      observedOptionsKey: SCORE_COLUMNS.observation.numeric,
      promptLabel: "scores.<name> (numeric)",
    },
    {
      observedOptionsKey: SCORE_COLUMNS.observation.categorical,
      promptLabel: "scores.<name> (categorical)",
    },
    {
      observedOptionsKey: SCORE_COLUMNS.observation.boolean,
      promptLabel: "scores.<name> (boolean)",
    },
    {
      observedOptionsKey: SCORE_COLUMNS.trace.numeric,
      promptLabel: "traceScores.<name> (numeric)",
    },
    {
      observedOptionsKey: SCORE_COLUMNS.trace.categorical,
      promptLabel: "traceScores.<name> (categorical)",
    },
    {
      observedOptionsKey: SCORE_COLUMNS.trace.boolean,
      promptLabel: "traceScores.<name> (boolean)",
    },
  ],
});

/** The selected search scopes, or the registry's default ones when none is selected. */
export function effectiveSearchType(
  searchType: readonly TracingSearchType[] | null,
  registry: FieldRegistry,
): TracingSearchType[] {
  return [...(searchType ?? registry.defaultSearchType)];
}

/**
 * `name` as a field reference, tried in order: a metadata namespace, a keyed
 * option namespace, `metadata.<key>` (numeric with `numericMetadata`), a
 * score path, `has` / `in`, a search scope, then a field id or alias. Null
 * for an unknown name or a dot path without a key.
 */
function resolveFromRegistry(
  name: string,
  registry: FieldRegistry,
  byName: ReadonlyMap<string, FieldDef>,
): FieldRef | null {
  const lower = name.toLowerCase();
  for (const [namespace, column] of Object.entries(
    registry.metadataNamespaces ?? {},
  )) {
    const prefix = `${namespace}.`;
    if (lower.startsWith(prefix.toLowerCase())) {
      const key = unquote(name.slice(prefix.length)).value;
      return key.length > 0
        ? { type: "metadata", key, namespace, column }
        : null;
    }
  }
  for (const [namespace, column] of Object.entries(
    registry.keyedOptionNamespaces ?? {},
  )) {
    const prefix = `${namespace}.`;
    if (lower.startsWith(prefix.toLowerCase())) {
      const key = unquote(name.slice(prefix.length)).value;
      return key.length > 0
        ? { type: "keyedOptions", key, namespace, column }
        : null;
    }
  }
  if (registry.metadata && lower.startsWith(METADATA_PREFIX)) {
    const key = unquote(name.slice(METADATA_PREFIX.length)).value;
    if (key.length === 0) return null;
    return registry.numericMetadata
      ? { type: "metadata", key, numeric: true }
      : { type: "metadata", key };
  }
  if (registry.traceScores) {
    for (const prefix of TRACE_SCORE_PREFIXES) {
      if (lower.startsWith(prefix)) {
        const key = unquote(name.slice(prefix.length)).value;
        return key.length > 0 ? { type: "scores", key, level: "trace" } : null;
      }
    }
  }
  if (registry.scores) {
    for (const prefix of SCORE_PREFIXES) {
      if (lower.startsWith(prefix)) {
        const key = unquote(name.slice(prefix.length)).value;
        return key.length > 0
          ? { type: "scores", key, level: "observation" }
          : null;
      }
    }
  }
  if (lower === HAS_KEY && registry.allowPresence !== false)
    return { type: "pseudo", id: lower };
  if (
    registry.allowFreeText &&
    Object.keys(registry.searchScopes).length > 0 &&
    lower === "in"
  )
    return { type: "pseudo", id: "in" };
  const scope = Object.hasOwn(registry.searchScopes, lower)
    ? registry.searchScopes[lower]
    : undefined;
  if (registry.allowFreeText && scope)
    return { type: "searchScope", id: lower, scope };
  const field = byName.get(lower);
  return field ? { type: "field", field } : null;
}

/**
 * Resolve a user-typed key (case-insensitive, alias-aware) to a field, a
 * metadata/score dot path (the key keeps its case), or a pseudo-field.
 * Null = unknown key.
 */
export function resolveField(
  name: string,
  registry: FieldRegistry = EVENTS_FIELD_REGISTRY,
): FieldRef | null {
  return registry.resolveField(name);
}

/**
 * A dot-path prefix typed/picked with no key after the dot (`metadata.`,
 * `scores.`, `traceScores.` and accepted aliases). These parse as free text
 * (no colon), so without this guard committing one would silently set the
 * full-text searchQuery to the bare prefix.
 */
export function isDanglingDotPrefix(
  value: string,
  registry: FieldRegistry = EVENTS_FIELD_REGISTRY,
): boolean {
  return registry.isDanglingDotPrefix(value);
}

// ---- operator validity ----
//
// One table consulted by the parser (span diagnostics), the validator (commit
// gate), and the adapter (lowering guard), so the three layers cannot drift.
// Everything allowed here lowers to a filter shape the events tRPC contract
// accepts today (filterTypeCompatibility.ts in @langfuse/shared).

const COMPARISONS: ReadonlySet<CompareOp> = new Set([">", "<", ">=", "<="]);
const STRING_OPS: ReadonlySet<CompareOp> = new Set(["exact", "~", "^", "$"]);

const OP_LABEL: Record<string, string> = {
  "~": "포함 (*term*)",
  "^": "이 글자로 시작 (term*)",
  $: "이 글자로 끝남 (*term)",
  exact: "정확히 같음 (=)",
};

function label(op: CompareOp): string {
  return OP_LABEL[op] ?? op;
}

/**
 * Is `op` (with `valueOp` grouping) usable on the field `ref` points at?
 * Returns the error message, or null when valid. Value-level checks (numeric
 * parse, ISO dates, true/false, has:/in: domains, flat-contract limits) live
 * in validate.ts.
 */
export function operatorIssue(
  ref: FieldRef,
  op: CompareOp,
  valueOp: "or" | "and" = "or",
): string | null {
  if (
    ref.type === "field" &&
    ref.field.operators &&
    !ref.field.operators.includes(op)
  )
    return `"${ref.field.id}"은(는) 「${label(op)}」을(를) 지원하지 않습니다`;
  if (valueOp === "and") {
    const isArray =
      ref.type === "field" && ref.field.syncMode === "arrayOption";
    if (!isArray) {
      const name = refName(ref);
      return `AND 묶음(모두 있음)은 traceTags 같은 목록 필드에만 쓸 수 있습니다 — "${name}"은(는) 목록이 아닙니다`;
    }
    if (op !== "=")
      return `AND 묶음은 그냥 값에만 쓸 수 있습니다. 「${label(op)}」에는 쓰지 마세요`;
  }

  switch (ref.type) {
    case "searchScope":
      return op === "="
        ? null
        : `${ref.id}: 뒤의 말 하나를 찾습니다 — 「${label(op)}」은(는) 지원하지 않습니다`;
    case "pseudo":
      if (op !== "=") {
        return `${ref.id}: 뒤에는 ${ref.id === "has" ? "값이 있는 필드" : "찾기 범위"}를 적습니다 — 「${label(op)}」은(는) 지원하지 않습니다`;
      }
      return null;
    case "metadata":
      // Comparisons lower to numberObject filters, which only views with
      // `numericMetadata` accept; everywhere else metadata matches text.
      if (COMPARISONS.has(op) && ref.numeric !== true) {
        return `덧붙인 정보 필터는 글을 찾습니다 — ${op} 비교는 지원하지 않습니다`;
      }
      return null;
    case "keyedOptions":
      if (op !== "=" && op !== "exact") {
        return `${refName(ref)}은(는) 적은 값과 맞춥니다 (${refName(ref)}:a 또는 ${refName(ref)}:(a OR b)) — 「${label(op)}」은(는) 지원하지 않습니다`;
      }
      return null;
    case "scores":
      if (STRING_OPS.has(op) && op !== "exact") {
        return `점수 필터는 숫자를 비교하거나 (${refName(ref)}:>0.8) 분류와 맞춥니다 (${refName(ref)}:positive) — 「${label(op)}」은(는) 지원하지 않습니다`;
      }
      return null;
    case "field": {
      const f = ref.field;
      if (f.directFilter === false) {
        return `"${f.id}"은(는) 값이 있는지만 확인할 수 있습니다 (has:${f.id} 또는 -has:${f.id})`;
      }
      if (f.filterColumn && (op === "~" || op === "^" || op === "$")) {
        return `"${f.id}"은(는) 정해진 선택지만 쓰므로 「${label(op)}」을(를) 지원하지 않습니다`;
      }
      if (f.kind === "number") {
        if (op === "~" || op === "^" || op === "$") {
          return `"${f.id}"은(는) 숫자 필드라서 「${label(op)}」을(를) 지원하지 않습니다`;
        }
        return null;
      }
      if (f.kind === "datetime") {
        if (op === "=" || op === "exact") {
          return `"${f.id}"은(는) 날짜 필드입니다 — 비교를 쓰세요 (예: ${f.id}:>2026-06-01)`;
        }
        if (!COMPARISONS.has(op)) {
          return `"${f.id}"은(는) 날짜 필드라서 「${label(op)}」을(를) 지원하지 않습니다`;
        }
        return null;
      }
      if (f.kind === "boolean") {
        if (op !== "=" && op !== "exact") {
          return `"${f.id}"은(는) 참 · 거짓 필드라서 「${label(op)}」을(를) 지원하지 않습니다`;
        }
        return null;
      }
      // text
      if (COMPARISONS.has(op)) {
        return `"${f.id}"은(는) 글 필드라서 ${op}을(를) 지원하지 않습니다`;
      }
      if (f.syncMode === "arrayOption" && STRING_OPS.has(op)) {
        return `"${f.id}"은(는) 목록 필드입니다 — 값(${f.id}:a), 하나라도 있음(${f.id}:(a OR b)), 모두 있음(${f.id}:(a AND b)) 가운데 하나를 쓰세요`;
      }
      return null;
    }
  }
}

/**
 * Negation gaps: operations whose negative form has no counterpart in the
 * flat Langfuse filter contract.
 */
export function negationIssue(
  ref: FieldRef,
  op: CompareOp,
  valueOp: "or" | "and" = "or",
): string | null {
  const issue = operatorIssue(ref, op, valueOp);
  if (issue) return issue;
  if (
    ref.type === "field" &&
    ref.field.negatedOperators &&
    !ref.field.negatedOperators.includes(op)
  )
    return `"${ref.field.id}"은(는) 「${label(op)}」의 부정을 지원하지 않습니다`;
  if (
    ref.type === "searchScope" ||
    (ref.type === "pseudo" && ref.id === "in")
  ) {
    return `찾기 범위는 부정할 수 없습니다 — 찾을 말은 전체에 걸립니다`;
  }
  if (valueOp === "and") {
    // NOT(all of) would mean "missing at least one" — no such array operator.
    return `"${refName(ref)}"의 「모두 있음」 묶음을 부정한 조건은 나타낼 수 없습니다 — 값을 하나씩 부정하세요`;
  }
  if (ref.type === "pseudo") {
    return null; // -has: is valid (missing value); in: was rejected above.
  }
  if (op === "^" || op === "$") {
    return `「${label(op)}」을(를) 부정한 조건은 나타낼 수 없습니다`;
  }
  if (ref.type === "metadata" && COMPARISONS.has(op)) {
    // An inverted comparison would drop rows whose value is missing or not a
    // number, which the negation keeps.
    return `덧붙인 정보의 비교를 부정한 조건은 나타낼 수 없습니다 — 반대 비교를 쓰세요 (예: ${refName(ref)}:<=n)`;
  }
  if (op === "exact" || op === "=") {
    if (ref.type === "metadata") {
      // stringObject has no "does not equal" — only does-not-contain.
      return op === "exact"
        ? `덧붙인 정보가 값과 다르다는 조건은 나타낼 수 없습니다 — -${refName(ref)}:*value* (포함하지 않음)를 쓰세요`
        : null; // '=' on metadata negates via categoryOptions? No — handled below.
    }
    if (ref.type === "scores") {
      // Numeric scores have no != ; categorical scores negate via none-of.
      return null; // checked per-value in validate.ts (numeric vs categorical)
    }
    if (ref.type === "field") {
      const f = ref.field;
      if (f.kind === "number") {
        return `"${f.id}" 값과 다르다는 조건은 나타낼 수 없습니다 — 비교를 쓰세요 (${f.id}:<n 또는 ${f.id}:>n)`;
      }
      if (f.kind === "boolean") return null; // inverts the value
      // Negated exact on a textSearch field (`-name:=abc`) IS representable: it
      // is exact-inequality, which lowers to a stringOptions `none of` (there is
      // no `string !=`, but the option-set form covers it — and it is the shape
      // the facet emits when one value is unchecked). So no negation gap here.
      return null;
    }
  }
  return null;
}

function refName(ref: FieldRef): string {
  switch (ref.type) {
    case "field":
      return ref.field.id;
    case "metadata":
      return `${ref.namespace ?? "metadata"}.${quoteIfNeeded(ref.key)}`;
    case "keyedOptions":
      return `${ref.namespace}.${quoteIfNeeded(ref.key)}`;
    case "scores":
      return ref.level === "trace"
        ? `traceScores.${quoteIfNeeded(ref.key)}`
        : `scores.${quoteIfNeeded(ref.key)}`;
    case "pseudo":
    case "searchScope":
      return ref.id;
  }
}

/** Canonical query-text key for a resolved field reference. */
export function canonicalKey(ref: FieldRef): string {
  return refName(ref);
}
