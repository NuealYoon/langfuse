// @vitest-environment node

import { deriveComposerSegments } from "@/src/features/search-bar/lib/composer-segments";
import { explainSegment } from "@/src/features/search-bar/lib/explain";
import { FIELDS } from "@/src/features/search-bar/lib/fields";
import { SESSIONS_FIELD_REGISTRY } from "@/src/features/filters/config/sessionsSearchRegistry";
import { SCORES_FIELD_REGISTRY } from "@/src/features/scores/constants/scoresSearchRegistry";

/** Explain the nth token of `query` as the tooltip reads it. */
function explain(query: string, index = 0): string | null {
  const segment = deriveComposerSegments(query)[index];
  const explanation =
    segment === undefined ? null : explainSegment(segment, undefined, query);
  return explanation === null
    ? null
    : `${explanation.subject} ${explanation.predicate}`.trim();
}

describe("explainSegment", () => {
  it.each([
    ["Session ID", SESSIONS_FIELD_REGISTRY],
    ["점수 이름", SCORES_FIELD_REGISTRY],
  ] as const)("explains the default field %s", (subject, registry) => {
    const segment = deriveComposerSegments(
      '"refund policy"',
      undefined,
      registry,
    )[0]!;
    expect(explainSegment(segment, registry)).toEqual({
      subject,
      predicate: '값에 "refund policy" 글자가 있습니다.',
    });
  });

  it("explains search scopes separately from column filters", () => {
    expect(explain('content:"refund policy"')).toBe(
      '내용 — 입력과 출력에서만 찾기: "refund policy".',
    );
    expect(explain('all:"refund policy"')).toBe(
      '모든 필드 — ID, 이름, 입력, 출력에서 찾기: "refund policy".',
    );
    expect(explain('input:"refund policy"')).toBe(
      '입력 값에 "refund policy" 글자가 있습니다.',
    );
  });

  it("explains a restored search scope as a scope selection", () => {
    expect(explain('in:(id OR input) "refund policy"')).toBe(
      "찾기 범위 id 또는 input에서 찾습니다.",
    );
    expect(explain('in:(id OR input) "refund policy"', 1)).toBe(
      '글로 찾기 "refund policy" — in:으로 고른 범위에서 찾습니다.',
    );
    expect(explain('"refund policy"')).toBe(
      '글로 찾기 "refund policy" — ID, 이름, 입력, 출력에서 찾습니다.',
    );
  });

  it("explains the shapes users misread", () => {
    // The reported confusion: what does a leading dash mean, and what is `env`?
    expect(explain("-env:langfuse-experiments")).toBe(
      '환경 값이 "langfuse-experiments"인 것은 뺍니다.',
    );
    expect(explain("name:(a OR b)")).toBe(
      '이름 값이 정확히 "a" 또는 "b"입니다.',
    );
    expect(explain("latency:>2")).toBe("걸린 시간 값이 2초보다 큽니다.");
  });

  it("names the operator each `=` default actually lowers to", () => {
    // Same-looking syntax, three different operators — the whole point of the
    // tooltip. Text columns contain, option columns and metadata match exactly.
    expect(explain("name:chat")).toBe('이름 값에 "chat" 글자가 있습니다.');
    expect(explain("name:=chat")).toBe('이름 값이 정확히 "chat"입니다.');
    expect(explain("metadata.region:eu")).toBe(
      '덧붙인 정보 "region" 값이 정확히 "eu"입니다.',
    );
    expect(explain("level:ERROR")).toBe('상태 값이 "ERROR"입니다.');
    expect(explain("statusMessage:chat*")).toBe(
      '상태 글 값이 "chat" 글자로 시작합니다.',
    );
    // `:=` and the bare form lower to the same numeric filter, so a number
    // never reads as a quoted string.
    expect(explain("latency:=2")).toBe(explain("latency:2"));
    expect(explain("latency:=2")).toBe("걸린 시간 값이 2초입니다.");
  });

  it("reads a negated comparison as its flipped operator, like the lowering", () => {
    // Comparisons and booleans invert (INVERTED_COMPARISON / !value) instead of
    // hiding, so the copy must too.
    expect(explain("-latency:>2")).toBe("걸린 시간 값이 2초 이하입니다.");
    expect(explain("isRootObservation:true")).toBe("맨 위 Observation임.");
    expect(explain("-isRootObservation:true")).toBe(
      "맨 위 Observation이 아님.",
    );
    expect(explain("isRootObservation:false")).toBe(
      "맨 위 Observation이 아님.",
    );
    expect(explain("hasInput:false")).toBe("입력이 없음.");
    expect(explain("-name:*chat*")).toBe('이름 값에 "chat" 글자가 없습니다.');
    expect(explain("startTime:>2026-06-01")).toBe(
      "시작 시간 값이 2026-06-01 뒤입니다.",
    );
    expect(explain("-level:(ERROR OR WARNING)")).toBe(
      '상태 값이 "ERROR", "WARNING"인 것은 모두 뺍니다.',
    );
  });

  it("explains groups, null checks, scores, free text and keywords", () => {
    expect(explain("tags:(a AND b)")).toBe(
      'Trace 태그 값에 "a", "b"이(가) 모두 있습니다.',
    );
    expect(explain("tags:a")).toBe('Trace 태그 값에 "a"이(가) 있습니다.');
    expect(explain("has:endTime")).toBe("끝난 시간 값이 있습니다.");
    expect(explain("-has:endTime")).toBe("끝난 시간 값이 없습니다.");
    expect(explain("scores.accuracy:>0.8")).toBe(
      '점수 "accuracy" 값이 0.8보다 큽니다.',
    );
    expect(explain("totalCost:>0.5")).toBe("전체 비용 값이 $0.5보다 큽니다.");
    // The label already says "per second" — don't spell the unit out twice.
    expect(explain("tps:>=50")).toBe("초당 Token 값이 50 이상입니다.");
    expect(explain("refund policy")).toBe(
      '글로 찾기 "refund policy" — ID, 이름, 입력, 출력에서 찾습니다.',
    );
    expect(explain("level:ERROR AND latency:>2", 1)).toBe(
      "AND — 모든 필터에 맞아야 합니다.",
    );
  });

  it("says nothing where it has nothing to say", () => {
    expect(explain("nope:1")).toBeNull(); // unknown field → its own diagnostic
    expect(explain("(")).toBeNull();
  });

  it("gives every registry field a usable label", () => {
    for (const field of FIELDS) {
      // A camelCase id or a unit suffix reads as broken English in a sentence.
      expect(field.label, field.id).not.toMatch(/[a-z][A-Z]|[()$]/);
      if (field.kind === "boolean") {
        // Without this the false case silently falls back to the true phrase.
        expect(field.negatedLabel, field.id).toBeDefined();
        continue;
      }
      // Only array fields get a plural verb ("Trace tags include"); everything
      // else is followed by "is", so a plural label would read "… tokens is".
      // "Status" is a singular noun that happens to end in s.
      if (field.syncMode !== "arrayOption" && field.label !== "Status") {
        expect(field.label, field.id).not.toMatch(/s$/);
      }
    }
  });
});
