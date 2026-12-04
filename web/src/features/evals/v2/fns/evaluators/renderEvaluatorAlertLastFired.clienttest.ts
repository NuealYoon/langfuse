// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderEvaluatorAlertLastFired } from "./renderEvaluatorAlertLastFired";

describe("renderEvaluatorAlertLastFired", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-03T12:00:00.000Z"));
  });

  afterEach(() => vi.useRealTimers());

  it("renders the relative time of the latest alert emission", () => {
    expect(
      renderEvaluatorAlertLastFired(new Date("2026-06-01T12:00:00.000Z")),
    ).toBe("마지막 알림: 2일 전");
  });

  it("renders alerts that have not fired", () => {
    expect(renderEvaluatorAlertLastFired(null)).toBe("알린 적 없음");
  });
});
