import { formatDistanceToNowStrict } from "date-fns";
import { ko } from "date-fns/locale";

/** Renders the most recent evaluator alert emission time. */
export function renderEvaluatorAlertLastFired(alertedAt: Date | null): string {
  return alertedAt
    ? `마지막 알림: ${formatDistanceToNowStrict(alertedAt, { addSuffix: true, locale: ko })}`
    : "알린 적 없음";
}
