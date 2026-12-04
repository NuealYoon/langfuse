import { formatDistanceToNowStrict } from "date-fns";

import { EvaluatorTypeBadge } from "@/src/features/evals/v2/components/Evaluators/EvaluatorTypeBadge/EvaluatorTypeBadge";
import type { RuleEvaluatorOption } from "@/src/features/evals/v2/types/rules";

export function EvaluatorPickerOption({
  evaluator,
}: {
  evaluator: RuleEvaluatorOption;
}) {
  const creator =
    evaluator.createdByUser?.name ??
    evaluator.createdByUser?.email ??
    "알 수 없음";
  const updated = evaluator.updatedAt
    ? formatDistanceToNowStrict(evaluator.updatedAt, { addSuffix: true })
    : null;

  return (
    <div className="ph-no-capture flex min-w-0 flex-1 items-center gap-3">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span className="min-w-0 truncate" title={evaluator.name}>
          {evaluator.name}
        </span>
        <div className="shrink-0">
          <EvaluatorTypeBadge type={evaluator.type} />
        </div>
      </div>
      <div className="text-muted-foreground flex max-w-[45%] min-w-0 shrink-0 items-center justify-end gap-1 text-xs">
        <span className="min-w-0 truncate" title={`만든 사람: ${creator}`}>
          {creator}
        </span>
        {updated ? (
          <>
            <span aria-hidden>·</span>
            <span className="shrink-0" title={`고친 때: ${updated}`}>
              {updated}
            </span>
          </>
        ) : null}
      </div>
    </div>
  );
}
