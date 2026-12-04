/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { BadgeShell } from "@/src/components/design-system/Badge/Badge";
import { Button } from "@/src/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/src/components/ui/tooltip";
import { GitCompareArrows, X } from "@langfuse/icons";
import {
  describeScoreComparisonFilter,
  type ScoreComparisonFilter,
} from "@/src/features/experiments/fns/scoreComparisonFilter";

export type ScoreComparisonPill = {
  filter: ScoreComparisonFilter;
  scoreName: string;
  comparisonName: string;
};

/**
 * The active score comparisons, in plain English ("Worse groundedness than
 * judge-haiku-baseline") and removable — the same affordance the score filters
 * get, for the one predicate that is evaluated in the client.
 */
export const ScoreComparisonFilterPills = ({
  pills,
  onRemove,
}: {
  pills: ScoreComparisonPill[];
  onRemove: (filter: ScoreComparisonFilter) => void;
}) => {
  return (
    <div className="flex flex-wrap items-center gap-1.5 border-b px-2 py-2">
      {pills.map(({ filter, scoreName, comparisonName }) => {
        const label = describeScoreComparisonFilter({
          operator: filter.operator,
          scoreName,
          comparisonName,
        });
        return (
          <BadgeShell key={`${filter.level}-${filter.scoreKey}`} color="filled">
            <GitCompareArrows size="sm" />
            <span className="truncate" title={label}>
              {label}
            </span>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground shrink-0 cursor-default underline decoration-dotted">
                  이 쪽
                </span>
              </TooltipTrigger>
              <TooltipContent className="max-w-[280px]">
                한 평가 실행의 점수를 다른 평가 실행의 점수와 견주는 일은 항목을
                찾는 조회로 할 수 없어, 지금 쪽에 불러온 항목에서만 골라냅니다.
                나머지는 다음 쪽으로 넘겨 확인하세요.
              </TooltipContent>
            </Tooltip>
            <Button
              variant="ghost"
              size="sm"
              className="h-4 w-4 shrink-0 p-0 hover:bg-transparent"
              onClick={(event) => {
                event.stopPropagation();
                onRemove(filter);
              }}
            >
              <X size="base" color="default" />
            </Button>
          </BadgeShell>
        );
      })}
    </div>
  );
};
