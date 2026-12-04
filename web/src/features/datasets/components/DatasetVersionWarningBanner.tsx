/* eslint-disable @repo/no-style-props */
import { Info } from "@langfuse/icons";
import { format } from "date-fns";
import { Button } from "@/src/components/ui/button";

type DatasetVersionWarningBannerProps = {
  selectedVersion: Date;
  resetToLatest: () => void;
  className?: string;
  changeCounts?: {
    upserts: number;
    deletes: number;
  };
};

export function DatasetVersionWarningBanner({
  selectedVersion,
  resetToLatest,
  className = "",
  changeCounts,
}: DatasetVersionWarningBannerProps) {
  const totalChanges = changeCounts
    ? changeCounts.upserts + changeCounts.deletes
    : 0;
  const hasChanges = totalChanges > 0;

  return (
    <div
      className={`border-accent-dark-blue/10 bg-accent-light-blue/30 flex items-start gap-3 border-b p-3 ${className}`}
    >
      <Info size="base" __rawClassName="mt-0.5" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <p className="text-muted-foreground text-sm wrap-break-word">
            보고 있는 버전:{" "}
            <span className="text-foreground font-bold">
              {format(selectedVersion, "MMM d, yyyy 'at' h:mm a")}
            </span>
          </p>
          <Button
            onClick={resetToLatest}
            variant="link"
            className="h-auto shrink-0 p-0 text-sm underline-offset-4"
          >
            최신으로 돌아가기
          </Button>
        </div>
        {changeCounts && hasChanges && (
          <p className="text-muted-foreground text-xs">
            이 버전 뒤로 {totalChanges}번 바뀜:
            {changeCounts.upserts > 0 &&
              ` 추가 · 고침 ${changeCounts.upserts}개`}
            {changeCounts.deletes > 0 && ` 지움 ${changeCounts.deletes}개`}
          </p>
        )}
      </div>
    </div>
  );
}
