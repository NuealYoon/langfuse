/* eslint-disable react/no-unstable-nested-components */
import { useId, useMemo } from "react";
import { Star } from "@langfuse/icons";
import type { FilterState } from "@langfuse/shared";

import { Radio } from "@/src/components/design-system/Radio/Radio";
import type { LangfuseColumnDef } from "@/src/components/table/types";
import type { AbsoluteTimeRange } from "@/src/utils/date-range-utils";
import { compactNumberFormatter } from "@/src/utils/numbers";
import {
  SampleObservationSelectorBase,
  type SampleObservation,
} from "@/src/features/evals/v2/components/Evaluators/Testing/components/SampleObservationSelectorBase/SampleObservationSelectorBase";
import { EVALUATOR_FIELD_REGISTRY } from "@/src/features/evals/v2/constants/evaluatorSearchRegistry";

const preserveObservedOptions: Parameters<
  typeof SampleObservationSelectorBase
>[0]["mapObservedOptions"] = (observed) => observed;

const resolveSelection: Parameters<
  typeof SampleObservationSelectorBase
>[0]["resolveSelection"] = (observations, selectedObservationId) => {
  const selectedObservationMatches = observations.some(
    (observation) => observation.id === selectedObservationId,
  );
  return (selectedObservationId === null && observations.length > 0) ||
    (selectedObservationId !== null && !selectedObservationMatches)
    ? (observations[0] ?? null)
    : undefined;
};

export function EvaluatorSampleObservationSelector({
  projectId,
  timeRange,
  selectedObservationId,
  filterState,
  onFilterStateChange,
  onSelect,
  onOpenTrace,
}: {
  projectId: string;
  timeRange: AbsoluteTimeRange | null;
  selectedObservationId: string | null;
  filterState: FilterState;
  onFilterStateChange: (filters: FilterState) => void;
  onSelect: (observation: SampleObservation | null) => void;
  onOpenTrace: (observation: SampleObservation) => void;
}) {
  const selectionGroupName = useId();
  const leadingColumns = useMemo<LangfuseColumnDef<SampleObservation>[]>(
    () => [
      {
        accessorKey: "sample",
        id: "sample",
        header: () => (
          <div className="flex w-full justify-center">
            <Star aria-hidden="true" size="base" />
            <span className="sr-only">표본</span>
          </div>
        ),
        headerBlock: true,
        headerLabel: "표본",
        size: 72,
        enableHiding: false,
        isFixedPosition: true,
        isPinnedLeft: true,
        cellPadding: "none",
        cell: ({ row }) => (
          <label
            className="flex h-full w-full cursor-pointer items-center justify-center px-2"
            htmlFor={`sample-selection-${selectionGroupName}-${row.original.id}`}
            onClick={(event) => event.stopPropagation()}
          >
            <Radio
              id={`sample-selection-${selectionGroupName}-${row.original.id}`}
              name={selectionGroupName}
              checked={selectedObservationId === row.original.id}
              aria-label={`${row.original.name ?? row.original.id} 항목을 표본으로 쓰기`}
              onChange={() => onSelect(row.original)}
            />
          </label>
        ),
      },
    ],
    [onSelect, selectedObservationId, selectionGroupName],
  );

  return (
    <SampleObservationSelectorBase
      projectId={projectId}
      timeRange={timeRange}
      filterState={filterState}
      onFilterStateChange={onFilterStateChange}
      previewFilters={filterState}
      tableName="evaluator-sample-observations"
      registry={EVALUATOR_FIELD_REGISTRY}
      selectedObservationId={selectedObservationId}
      onSelect={onSelect}
      onOpenTrace={onOpenTrace}
      leadingColumns={leadingColumns}
      resolveSelection={resolveSelection}
      getRowClassName={(observation) =>
        observation.id === selectedObservationId ? "bg-muted/50" : ""
      }
      filterDescription="이 평가자를 시험할 만한 대표 표본이 나오도록 Observation을 거르세요."
      filterTooltip="시험에 고를 수 있는 Observation을 이 필터로 정합니다."
      matchingDescription="평가자를 시험하고 변수 연결을 확인할 Observation을 고르세요."
      matchingTooltip="지금 필터와 전체 기간에 맞는 Observation입니다."
      formatCount={(count) => `(${compactNumberFormatter(count)}개)`}
      mapObservedOptions={preserveObservedOptions}
    />
  );
}
