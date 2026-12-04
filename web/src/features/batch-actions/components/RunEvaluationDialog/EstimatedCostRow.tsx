import { InfoIcon } from "@langfuse/icons";
import { api } from "@/src/utils/api";
import { usdFormatter } from "@/src/utils/numbers";
import { Skeleton } from "@/src/components/ui/skeleton";
import { CustomTooltip } from "@/src/components/design-system/CustomTooltip/CustomTooltip";

type EstimatedCostRowProps = {
  projectId: string;
  evaluators: Array<{ id: string; name: string }>;
  observationCount: number;
};

function formatCostEstimate(cost: number): string {
  if (cost > 0 && cost < 0.005) return "< $0.01";
  return `~${usdFormatter(cost, 2, 2)}`;
}

export function EstimatedCostRow(props: EstimatedCostRowProps) {
  const { projectId, evaluators, observationCount } = props;

  const evaluatorIds = evaluators.map((e) => e.id);

  const avgCostQuery = api.evals.avgCostByEvaluatorIds.useQuery(
    { projectId, evaluatorIds },
    { enabled: evaluators.length > 0 },
  );

  if (avgCostQuery.isLoading) {
    return (
      <div className="flex gap-2">
        <span className="text-muted-foreground shrink-0">
          예상 LLM API 키 비용:
        </span>
        <Skeleton className="h-4 w-16" />
      </div>
    );
  }

  const data = avgCostQuery.data;
  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="flex gap-2">
        <span className="text-muted-foreground shrink-0">
          예상 LLM API 키 비용:
        </span>
        <span className="text-muted-foreground">자료 없음</span>
      </div>
    );
  }

  const evaluatorsWithData = evaluatorIds.filter((id) => id in data);
  const evaluatorsWithoutData = evaluatorIds.filter((id) => !(id in data));
  const isPartial = evaluatorsWithoutData.length > 0;

  const totalEstimate = evaluatorsWithData.reduce(
    (sum, id) => sum + data[id].avgCost * observationCount,
    0,
  );

  return (
    <div className="flex gap-2">
      <span className="text-muted-foreground shrink-0">
        예상 LLM API 키 비용:
      </span>
      <span className="flex items-center gap-1 font-bold">
        {formatCostEstimate(totalEstimate)}
        {isPartial ? "*" : ""}
        <CustomTooltip
          content={
            <div className="space-y-2">
              <p className="text-xs">
                연결한 API 키에서 나갈 것으로 보이는 비용입니다(Langfuse 비용이
                아닙니다). 최근 7일 평가자 실행 비용의 평균으로 어림했습니다.
              </p>
              <div className="space-y-1">
                {evaluators.map(({ id, name }) => {
                  const entry = data[id];
                  return (
                    <div
                      key={id}
                      className="flex justify-between gap-4 text-xs"
                    >
                      <span className="truncate" title={name}>
                        {name}
                      </span>
                      <span className="shrink-0 tabular-nums">
                        {entry
                          ? formatCostEstimate(entry.avgCost * observationCount)
                          : "자료 없음"}
                      </span>
                    </div>
                  );
                })}
              </div>
              {isPartial ? (
                <p className="text-muted-foreground text-xs">
                  *일부만 어림했습니다. 실행한 적이 없는 평가자가 있습니다.
                </p>
              ) : null}
            </div>
          }
        >
          {({ getTriggerProps }) => (
            <InfoIcon {...getTriggerProps()} size="sm" color="muted" />
          )}
        </CustomTooltip>
      </span>
    </div>
  );
}
