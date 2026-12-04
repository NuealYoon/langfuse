import { HoverCard } from "@/src/components/design-system/HoverCard/HoverCard";
import { Info } from "@langfuse/icons";

interface SamplingMetadata {
  samplingRate: number;
  preflightEstimates?: {
    score1Count: number;
    score2Count: number;
    estimatedMatchedCount: number;
  };
  adaptiveFinal?: {
    usedFinal: boolean;
    reason: string;
  };
}

interface SamplingDetailsHoverCardProps {
  samplingMetadata: SamplingMetadata;
  mode?: "single" | "two";
  showLabel?: boolean;
}

export function SamplingDetailsHoverCard({
  samplingMetadata,
  mode = "two",
  showLabel = false,
}: SamplingDetailsHoverCardProps) {
  return (
    <HoverCard
      placement="bottom-start"
      content={
        <div className="w-80 p-3">
          <div className="space-y-3">
            <div>
              <h4 className="mb-2 text-sm font-bold">
                {mode === "single" ? "점수 수 어림" : "점수 어림"}
              </h4>
              <dl className="space-y-1 text-sm">
                {mode === "single" ? (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">전체 점수:</dt>
                    <dd className="font-bold">
                      ~
                      {samplingMetadata.preflightEstimates?.score1Count.toLocaleString()}
                    </dd>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">점수 1:</dt>
                      <dd className="font-bold">
                        ~
                        {samplingMetadata.preflightEstimates?.score1Count.toLocaleString()}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">점수 2:</dt>
                      <dd className="font-bold">
                        ~
                        {samplingMetadata.preflightEstimates?.score2Count.toLocaleString()}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">
                        짝이 맞는 것(어림):
                      </dt>
                      <dd className="font-bold">
                        ~
                        {samplingMetadata.preflightEstimates?.estimatedMatchedCount.toLocaleString()}
                      </dd>
                    </div>
                  </>
                )}
              </dl>
            </div>

            <div>
              <h4 className="mb-2 text-sm font-bold">조회를 줄인 방법</h4>
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">표본 뽑기:</dt>
                  <dd className="font-bold">
                    {(samplingMetadata.samplingRate * 100).toFixed(1)}% (해시
                    기준)
                  </dd>
                </div>
                {samplingMetadata.adaptiveFinal && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">겹친 것 빼기:</dt>
                    <dd className="font-bold">
                      {samplingMetadata.adaptiveFinal.usedFinal
                        ? "켜짐"
                        : "속도를 위해 건너뜀"}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <p className="text-muted-foreground text-xs">
              해시를 기준으로 표본을 뽑아, 다시 조회해도 결과가 같고 통계도
              정확합니다.
            </p>
          </div>
        </div>
      }
    >
      {({ getTriggerProps }) => (
        <button
          type="button"
          className={
            showLabel
              ? "text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
              : "hover:bg-muted-foreground/10 inline-flex h-4 w-4 items-center justify-center rounded-full"
          }
          aria-label="표본 뽑기 자세히 보기"
          {...getTriggerProps()}
        >
          {showLabel && <span>표본 자료</span>}
          <Info size="sm" color={showLabel ? "inherit" : "muted"} />
        </button>
      )}
    </HoverCard>
  );
}
