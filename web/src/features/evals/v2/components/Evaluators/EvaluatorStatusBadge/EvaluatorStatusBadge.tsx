import { useMemo } from "react";
import Link from "next/link";
import {
  getEvaluatorBlockMetadata,
  type EvaluatorBlockReason,
} from "@langfuse/shared";
import { BadgeShell } from "@/src/components/design-system/Badge/Badge";
import { HoverCard } from "@/src/components/design-system/HoverCard/HoverCard";

type ExecutionSummary = { total: number; failed: number };

function getStatus({
  ruleCount,
  summary,
  blocked,
}: {
  ruleCount: number;
  summary: ExecutionSummary | undefined;
  blocked: boolean;
}) {
  if (blocked) return "Blocked";
  if (ruleCount === 0) return "Inactive";
  if (!summary) return "Unknown";
  if (summary.total === 0) return "Inactive";
  if (summary.failed === 0) return "Healthy";
  return summary.failed / summary.total >= 0.5 ? "Failing" : "Degraded";
}

const colors = {
  Blocked: "error",
  Inactive: "filled",
  Healthy: "success",
  Degraded: "warning",
  Failing: "error",
  Unknown: "filled",
} as const;

const labels = {
  Blocked: "막힘",
  Inactive: "꺼짐",
  Healthy: "정상",
  Degraded: "일부 실패",
  Failing: "실패",
  Unknown: "—",
} as const;

/** Displays evaluator health from the most recent execution traces of the last seven days. */
export function EvaluatorStatusBadge({
  ruleCount,
  summary,
  blocked = false,
  blockReason = null,
  blockMessage = null,
  executionsHref,
}: {
  ruleCount: number;
  summary: ExecutionSummary | undefined;
  blocked?: boolean;
  blockReason?: EvaluatorBlockReason | null;
  blockMessage?: string | null;
  executionsHref: string | null;
}) {
  const status = getStatus({ ruleCount, summary, blocked });
  const explanation = useMemo(() => {
    if (status === "Blocked") {
      return (
        blockMessage ??
        (blockReason
          ? getEvaluatorBlockMetadata(blockReason).message
          : "이 평가자는 막혀 있습니다.")
      );
    }
    if (ruleCount === 0) {
      return "이 평가자에 붙은 규칙이 없습니다.";
    }
    if (status === "Unknown") {
      return "실행 상태를 알 수 없습니다.";
    }
    if (status === "Inactive") {
      return "최근 7일 동안 실행 Trace가 없습니다.";
    }
    if (status === "Healthy") {
      return summary?.total === 1
        ? "최근 7일 동안 한 번 실행했고 성공했습니다."
        : `최근 7일 동안 마지막 ${summary?.total}번의 실행이 모두 성공했습니다.`;
    }
    return `최근 7일 동안 마지막 실행 Trace ${summary?.total}개 중 ${summary?.failed}개가 실패했습니다.`;
  }, [status, blockMessage, blockReason, ruleCount, summary]);

  const badge = (
    <BadgeShell color={colors[status]}>
      <span className="uppercase">{labels[status]}</span>
    </BadgeShell>
  );

  return (
    <HoverCard
      openDelay={200}
      placement="bottom-start"
      content={
        <div className="w-80 p-3 text-sm">
          <p>{explanation}</p>
          {executionsHref && (
            <Link
              href={executionsHref}
              onClick={(event) => event.stopPropagation()}
              className="text-primary mt-2 inline-block underline"
            >
              실행 기록 보기
            </Link>
          )}
        </div>
      }
    >
      {({ getTriggerProps }) =>
        executionsHref ? (
          <Link
            {...getTriggerProps({
              onClick: (event) => event.stopPropagation(),
            })}
            href={executionsHref}
            aria-label={`실행 기록 보기: ${labels[status]}`}
            className="focus-visible:ring-ring inline-flex rounded-sm focus-visible:ring-2 focus-visible:outline-none"
          >
            {badge}
          </Link>
        ) : (
          <span className="inline-flex" tabIndex={0} {...getTriggerProps()}>
            {badge}
          </span>
        )
      }
    </HoverCard>
  );
}
