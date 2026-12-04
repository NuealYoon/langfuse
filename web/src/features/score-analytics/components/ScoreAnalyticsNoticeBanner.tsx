import { Clock, Info } from "@langfuse/icons";
import { assertUnreachable } from "@/src/utils/types";
import type { ScoreAnalyticsContextValue } from "./ScoreAnalyticsProvider";
import { SamplingDetailsHoverCard } from "./SamplingDetailsHoverCard";

type ScoreAnalyticsNoticeBannerProps =
  | {
      variant: "loading";
      estimate: ScoreAnalyticsContextValue["estimate"];
    }
  | {
      variant: "sampled";
      data: NonNullable<ScoreAnalyticsContextValue["data"]>;
    };

export function ScoreAnalyticsNoticeBanner(
  props: ScoreAnalyticsNoticeBannerProps,
) {
  if (props.variant === "loading") {
    const { estimate } = props;
    const showLargeDataset = Boolean(
      estimate && estimate.estimatedMatchedCount > 100_000,
    );

    return (
      <div className="bg-muted mb-4 rounded-md px-4 py-3">
        <div className="flex items-start gap-3">
          <Clock size="base" color="muted" __rawClassName="mt-0.5" />
          <div className="flex-1 space-y-1">
            <div className="text-sm font-bold">
              {showLargeDataset
                ? "많은 자료를 처리하는 중..."
                : "분석을 불러오는 중..."}
            </div>
            {estimate && (
              <div className="text-muted-foreground text-sm">
                {estimate.mode === "single"
                  ? `점수 약 ${estimate.score1Count.toLocaleString()}개를 분석합니다`
                  : `점수 1 약 ${estimate.score1Count.toLocaleString()}개, 점수 2 약 ${estimate.score2Count.toLocaleString()}개를 분석합니다`}
                {estimate.willSample && " • 표본만 뽑아 씁니다"}
                {estimate.estimatedQueryTime && (
                  <> • 예상 시간: {estimate.estimatedQueryTime}</>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (props.variant === "sampled") {
    const { data } = props;

    return (
      <div className="bg-muted mb-4 rounded-md px-4 py-3">
        <div className="flex items-start gap-3">
          <Info size="base" color="muted" __rawClassName="mt-0.5" />
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold">
              표본 자료
              <SamplingDetailsHoverCard
                samplingMetadata={data.samplingMetadata}
                mode={data.metadata.mode}
              />
            </div>
            <div className="text-muted-foreground text-sm">
              {data.metadata.mode === "single"
                ? `점수 약 ${data.samplingMetadata.preflightEstimates?.score1Count.toLocaleString()}개에서 ${(data.samplingMetadata.samplingRate * 100).toFixed(2)}%를 뽑은 결과입니다.`
                : `점수 1 약 ${data.samplingMetadata.preflightEstimates?.score1Count.toLocaleString()}개와 점수 2 약 ${data.samplingMetadata.preflightEstimates?.score2Count.toLocaleString()}개에서 ${(data.samplingMetadata.samplingRate * 100).toFixed(2)}%를 뽑은 결과입니다.`}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return assertUnreachable(props);
}
