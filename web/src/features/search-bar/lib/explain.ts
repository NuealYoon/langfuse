// Plain-language explanation of a single query token: the field in bold, then
// what the token asks of it — "Name is exactly "gpt-5.4"". Pure, no React.
//
// Derived from the parsed token (registry field + operator + values), never a
// per-filter string table — so a new field explains itself. The operator
// semantics mirror adapter.ts's lowering: a negated comparison flips through
// the SAME `INVERTED_COMPARISON` map, and `=` reads as "contains" or "is"
// exactly where the adapter lowers it that way.
//
// The bold lead-in is the FIELD, not the operator: an operator lead-in repeats
// the word the predicate already carries ("Exactly. … is exactly …"), and the
// field is the half users actually misread (`env`, `tps`, `-`).

import { astToFilterState, INVERTED_COMPARISON } from "./adapter";
import type { ASTNode, CompareOp } from "./ast";
import type { ComposerSegment, FilterSegment } from "./composer-segments";
import {
  EVENTS_FIELD_REGISTRY,
  type FieldDef,
  type FieldRef,
  type FieldRegistry,
} from "./fields";
import { parse } from "./langQ";

export type TokenExplanation = {
  /** Bold lead-in: the field this token filters on. */
  subject: string;
  /** The rest of the sentence, ending in a period. Empty when the subject is
   *  the whole explanation (a boolean token states itself). */
  predicate: string;
};

type ComparisonOp = keyof typeof INVERTED_COMPARISON;

function isComparison(op: CompareOp): op is ComparisonOp {
  return op === ">" || op === "<" || op === ">=" || op === "<=";
}

function quote(value: string): string {
  return `"${value}"`;
}

/** `"a"` · `"a" or "b"` · `"a", "b" or "c"` */
function joinValues(values: string[], conjunction: "or" | "and"): string {
  const quoted = values.map(quote);
  if (quoted.length <= 1) return quoted[0] ?? '""';
  return `${quoted.slice(0, -1).join(", ")}${conjunction === "or" ? " 또는 " : ", "}${quoted.at(-1)}`;
}

/** Plain list — reads better than "or" after a "none of". */
function commaList(values: string[]): string {
  return values.map(quote).join(", ");
}

/**
 * Number spelled out — "2 seconds", "$0.5". Only units the field's label does
 * not already carry are spelled out ("Tokens per second is 50", not "50 tok/s").
 */
function amount(raw: string, field: FieldDef | undefined): string {
  const value = raw.trim();
  if (field?.unit === "s") return `${value}초`;
  if (field?.unit === "$") return `$${value}`;
  return value;
}

/** The token's subject — a field's human name, or a user-defined key. */
function subjectOf(ref: FieldRef): string {
  switch (ref.type) {
    case "field":
      return ref.field.label;
    case "metadata":
      return `덧붙인 정보 ${quote(ref.key)}`;
    case "keyedOptions":
      return `${ref.namespace[0]!.toUpperCase()}${ref.namespace.slice(1)} ${quote(ref.key)}`;
    case "scores":
      return ref.level === "trace"
        ? `Trace 점수 ${quote(ref.key)}`
        : `점수 ${quote(ref.key)}`;
    case "searchScope":
      return ref.scope.label;
    case "pseudo":
      return ref.id;
  }
}

function comparisonPredicate(
  op: ComparisonOp,
  ref: FieldRef,
  values: string[],
  negated: boolean,
): string {
  const effective = negated ? INVERTED_COMPARISON[op] : op;
  const field = ref.type === "field" ? ref.field : undefined;
  const raw = values[0] ?? "";
  if (field?.kind === "datetime") {
    return {
      ">": `값이 ${raw} 뒤입니다`,
      ">=": `값이 ${raw} 또는 그 뒤입니다`,
      "<": `값이 ${raw} 앞입니다`,
      "<=": `값이 ${raw} 또는 그 앞입니다`,
    }[effective];
  }
  const value = amount(raw, field);
  return {
    ">": `값이 ${value}보다 큽니다`,
    ">=": `값이 ${value} 이상입니다`,
    "<": `값이 ${value}보다 작습니다`,
    "<=": `값이 ${value} 이하입니다`,
  }[effective];
}

/** Predicate for `=`, whose meaning depends on the field's sync mode. */
function defaultOpPredicate(ref: FieldRef, seg: FilterSegment): string {
  const { values, valueOp, negated } = seg;
  const many = values.length > 1;

  // stringObject `=` is an exact match — unlike the contains default on a
  // plain text column.
  if (ref.type === "metadata") {
    return negated
      ? `값이 정확히 ${joinValues(values, "or")}인 것은 뺍니다`
      : `값이 정확히 ${joinValues(values, "or")}입니다`;
  }
  if (ref.type === "scores" || ref.type === "keyedOptions") {
    if (negated)
      return many
        ? `값이 ${commaList(values)}인 것은 모두 뺍니다`
        : `값이 ${quote(values[0] ?? "")}인 것은 뺍니다`;
    return `값이 ${joinValues(values, "or")}입니다`;
  }
  if (ref.type === "field" && ref.field.syncMode === "arrayOption") {
    if (valueOp === "and")
      return `값에 ${joinValues(values, "and")}이(가) 모두 있습니다`;
    if (negated)
      return many
        ? `값에 ${commaList(values)}이(가) 하나도 없습니다`
        : `값에 ${quote(values[0] ?? "")}이(가) 없습니다`;
    return `값에 ${joinValues(values, "or")}이(가) 있습니다`;
  }
  // Bare `=` on a text column is a substring search; grouped values are an
  // exact set (stringOptions), so they read differently.
  if (ref.type === "field" && ref.field.syncMode === "textSearch" && !many) {
    return negated
      ? `값에 ${quote(values[0] ?? "")} 글자가 없습니다`
      : `값에 ${quote(values[0] ?? "")} 글자가 있습니다`;
  }
  const exactly =
    ref.type === "field" && ref.field.syncMode === "textSearch"
      ? "정확히 "
      : "";
  if (negated)
    return many
      ? `값이 ${commaList(values)}인 것은 모두 뺍니다`
      : `값이 ${exactly}${quote(values[0] ?? "")}인 것은 뺍니다`;
  return `값이 ${exactly}${joinValues(values, "or")}입니다`;
}

function predicateOf(ref: FieldRef, seg: FilterSegment): string {
  const { op, values, negated } = seg;

  if (isComparison(op)) return comparisonPredicate(op, ref, values, negated);

  // Number equality, before the string-operator switch: `latency:2` and
  // `latency:=2` lower to the SAME numeric filter, so both must read "is 2
  // seconds" — not a quoted, unitless "is exactly "2"" for the `:=` spelling.
  if (ref.type === "field" && ref.field.kind === "number") {
    const value = amount(values[0] ?? "", ref.field);
    return negated ? `값이 ${value}인 것은 뺍니다` : `값이 ${value}입니다`;
  }

  switch (op) {
    case "exact":
      return negated
        ? `값이 정확히 ${joinValues(values, "or")}인 것은 뺍니다`
        : `값이 정확히 ${joinValues(values, "or")}입니다`;
    case "~":
      return negated
        ? `값에 ${joinValues(values, "or")} 글자가 없습니다`
        : `값에 ${joinValues(values, "or")} 글자가 있습니다`;
    case "^":
      return `값이 ${quote(values[0] ?? "")} 글자로 시작합니다`;
    case "$":
      return `값이 ${quote(values[0] ?? "")} 글자로 끝납니다`;
    default:
      return defaultOpPredicate(ref, seg);
  }
}

/** A boolean token needs no value in the copy: "Is not root observation." */
function explainBoolean(field: FieldDef, seg: FilterSegment): TokenExplanation {
  const asked = (seg.values[0] ?? "").trim().toLowerCase() === "true";
  const holds = seg.negated ? !asked : asked;
  const phrase = holds ? field.label : (field.negatedLabel ?? field.label);
  return { subject: `${phrase}.`, predicate: "" };
}

/** `has:` reads about its VALUE — the field that is (or isn't) set. */
function explainHas(
  seg: FilterSegment,
  registry: FieldRegistry,
): TokenExplanation {
  const labels = seg.values.map((value) => {
    const ref = registry.resolveField(value);
    return ref === null ? value : subjectOf(ref);
  });

  return {
    subject: labels.join(", "),
    predicate: seg.negated ? "값이 없습니다." : "값이 있습니다.",
  };
}

const KEYWORDS: Record<string, TokenExplanation> = {
  AND: { subject: "AND", predicate: "— 모든 필터에 맞아야 합니다." },
  OR: { subject: "OR", predicate: "— 둘 가운데 하나만 맞아도 됩니다." },
  NOT: { subject: "NOT", predicate: "— 뒤에 오는 필터에 맞는 것을 뺍니다." },
};

function hasCompatibilityScope(ast: ASTNode, registry: FieldRegistry): boolean {
  if (ast.kind === "and")
    return ast.children.some((node) => hasCompatibilityScope(node, registry));
  const ref = ast.kind === "filter" ? registry.resolveField(ast.key) : null;
  return ref?.type === "pseudo" && ref.id === "in";
}

/**
 * Explain one token in plain language, or null when there is nothing useful to
 * say (parentheses, an unknown field, an invalid token — those carry their own
 * diagnostic).
 */
export function explainSegment(
  seg: ComposerSegment,
  registry: FieldRegistry = EVENTS_FIELD_REGISTRY,
  queryText?: string,
): TokenExplanation | null {
  switch (seg.kind) {
    case "filter": {
      const ref = registry.resolveField(seg.displayField);
      if (ref === null) return null;
      if (ref.type === "pseudo") {
        return ref.id === "has"
          ? explainHas(seg, registry)
          : {
              subject: "찾기 범위",
              predicate: `${seg.values.join(" 또는 ")}에서 찾습니다.`,
            };
      }
      if (ref.type === "searchScope") {
        return {
          subject: ref.scope.label,
          predicate: `— ${ref.scope.description}: ${quote(seg.values[0] ?? "")}.`,
        };
      }
      if (ref.type === "field" && ref.field.kind === "boolean") {
        return explainBoolean(ref.field, seg);
      }
      return {
        subject: subjectOf(ref),
        predicate: `${predicateOf(ref, seg)}.`,
      };
    }
    case "freeText": {
      const parsed = parse(seg.raw, registry);
      const lowered = astToFilterState(parsed.ast, undefined, registry);
      if (!registry.allowFreeText && registry.defaultTextField !== null) {
        const ref = registry.resolveField(registry.defaultTextField);
        const filter = lowered.filters[0];
        if (
          ref?.type !== "field" ||
          !parsed.valid ||
          lowered.errors.length > 0 ||
          filter?.type !== "string"
        )
          return null;
        return {
          subject: ref.field.label,
          predicate:
            filter.operator === "contains"
              ? `값에 ${quote(filter.value)} 글자가 있습니다.`
              : `${filter.operator} ${quote(filter.value)}.`,
        };
      }
      const phrase = quote(lowered.searchQuery ?? seg.raw.trim());
      if (queryText !== undefined) {
        const query = parse(queryText, registry);
        if (
          query.valid &&
          query.ast !== null &&
          hasCompatibilityScope(query.ast, registry) &&
          astToFilterState(query.ast, undefined, registry).errors.length === 0
        ) {
          return {
            subject: "글로 찾기",
            predicate: `${phrase} — in:으로 고른 범위에서 찾습니다.`,
          };
        }
      }
      return {
        subject: "글로 찾기",
        predicate: registry.freeTextScopeLabel
          ? `${phrase} — ${registry.freeTextScopeLabel}에서 찾습니다.`
          : `${phrase}.`,
      };
    }
    case "operator":
      return KEYWORDS[seg.raw.toUpperCase()] ?? null;
    default:
      return null;
  }
}
