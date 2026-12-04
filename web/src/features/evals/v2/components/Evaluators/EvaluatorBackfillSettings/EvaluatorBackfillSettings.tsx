/* eslint-disable no-nested-ternary */
import { format, subMonths } from "date-fns";
import { Switch } from "@/src/components/design-system/Switch/Switch";
import { DateRangeInput } from "@/src/features/evals/v2/components/Evaluators/EvaluatorBackfillSettings/components/DateRangeInput/DateRangeInput";
import { Input } from "@/src/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { numberFormatter } from "@/src/utils/numbers";
import { cn } from "@/src/utils/tailwind";

export type EvaluatorBackfillWindow =
  | "24-hours"
  | "7-days"
  | "30-days"
  | "90-days"
  | "custom";

export type EvaluatorBackfillRange = {
  from: Date;
  to: Date;
};

const windowOptions: Array<{
  value: EvaluatorBackfillWindow;
  label: string;
  summaryLabel: string;
}> = [
  {
    value: "24-hours",
    label: "최근 24시간",
    summaryLabel: "최근 24시간",
  },
  {
    value: "7-days",
    label: "최근 7일",
    summaryLabel: "최근 7일",
  },
  {
    value: "30-days",
    label: "최근 30일",
    summaryLabel: "최근 30일",
  },
  {
    value: "90-days",
    label: "최근 90일",
    summaryLabel: "최근 90일",
  },
  {
    value: "custom",
    label: "기간 직접 정하기",
    summaryLabel: "고른 기간",
  },
];

export function EvaluatorBackfillSettings({
  enabled,
  canEnable,
  selectedWindow,
  range,
  maxItems,
  maxAllowedItems,
  matchingObservations,
  sampling,
  isEstimating,
  onEnabledChange,
  onWindowChange,
  onRangeChange,
  onMaxItemsChange,
}: {
  enabled: boolean;
  canEnable: boolean;
  selectedWindow: EvaluatorBackfillWindow;
  range: EvaluatorBackfillRange;
  maxItems: number;
  maxAllowedItems: number;
  matchingObservations: number;
  sampling: number;
  isEstimating: boolean;
  onEnabledChange: (enabled: boolean) => void;
  onWindowChange: (window: EvaluatorBackfillWindow) => void;
  onRangeChange: (range: EvaluatorBackfillRange) => void;
  onMaxItemsChange: (maxItems: number) => void;
}) {
  const cappedCount = Math.min(matchingObservations, maxItems);
  const samplingNote =
    sampling < 1 && cappedCount > 0
      ? ` 표본을 ${Math.round(sampling * 100)}% 뽑아 약 ${numberFormatter(Math.round(cappedCount * sampling), 0)}개를 평가합니다.`
      : "";
  const rangeDays = Math.max(
    1,
    Math.ceil(
      (range.to.getTime() - range.from.getTime()) / (24 * 60 * 60 * 1_000),
    ),
  );
  const selectedWindowOption = windowOptions.find(
    (option) => option.value === selectedWindow,
  );
  const rangeDescription =
    selectedWindow === "custom"
      ? `고른 기간(${rangeDays}일)`
      : (selectedWindowOption?.summaryLabel ?? "고른 기간");

  return (
    <section className="ml-6 max-w-full min-w-0">
      <div className="flex min-w-0 items-center gap-2">
        <Switch
          id="evaluator-backfill-enabled"
          size="sm"
          checked={enabled}
          disabled={!canEnable}
          onCheckedChange={onEnabledChange}
        />
        <label
          htmlFor="evaluator-backfill-enabled"
          className={cn(
            "min-w-0 text-sm leading-none",
            canEnable ? "cursor-pointer" : "text-muted-foreground",
          )}
        >
          이 필터에 맞는 지난 Observation에도 평가자 실행
        </label>
      </div>

      {enabled ? (
        <div className="mt-3 ml-9 max-w-full min-w-0 space-y-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
            <span>최신순으로 최대</span>
            <Input
              id="evaluator-backfill-max-items"
              aria-label="최대 개수"
              type="number"
              min={1}
              max={maxAllowedItems}
              className="w-20 text-right font-mono text-sm"
              value={maxItems}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (!Number.isFinite(value)) return;
                onMaxItemsChange(
                  Math.min(maxAllowedItems, Math.max(1, Math.floor(value))),
                );
              }}
            />
            <span>개를 평가 · 기간</span>
            <Select
              value={selectedWindow}
              onValueChange={(value) =>
                onWindowChange(value as EvaluatorBackfillWindow)
              }
            >
              <SelectTrigger
                aria-label="지난 Observation을 평가할 기간"
                className="w-fit max-w-full whitespace-nowrap"
                disableValueLineClamp
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {windowOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedWindow === "custom" ? (
            <DateRangeInput
              value={{
                from: format(range.from, "yyyy-MM-dd"),
                to: format(range.to, "yyyy-MM-dd"),
              }}
              min={format(subMonths(new Date(), 6), "yyyy-MM-dd")}
              max={format(new Date(), "yyyy-MM-dd")}
              fromAriaLabel="지난 Observation 평가 시작일"
              toAriaLabel="지난 Observation 평가 종료일"
              onValueChange={(value) =>
                onRangeChange({
                  from: new Date(`${value.from}T00:00:00`),
                  to: new Date(`${value.to}T23:59:59.999`),
                })
              }
            />
          ) : null}

          <p className="text-muted-foreground text-xs break-words">
            {isEstimating
              ? "조건에 맞는 Observation을 세는 중…"
              : matchingObservations > maxItems
                ? `${rangeDescription}의 Observation은 ${numberFormatter(matchingObservations, 0)}개입니다. 최신순으로 ${numberFormatter(cappedCount, 0)}개까지 평가합니다.${samplingNote}`
                : `${rangeDescription}의 Observation은 ${numberFormatter(matchingObservations, 0)}개이며 모두 한도 안에 있습니다.${samplingNote}`}
          </p>
        </div>
      ) : null}
    </section>
  );
}
