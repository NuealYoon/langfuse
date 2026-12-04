import { type ReactNode } from "react";
import { type DataCardActions } from "@/src/components/design-system/DataCard/DataCard";
import { type FilterState, type HomeDashboardPresetId } from "@langfuse/shared";
import { type ViewVersion } from "@langfuse/shared/query";
import { type DashboardDateRangeAggregationOption } from "@/src/utils/date-range-utils";
import { TracesBarListCard } from "@/src/features/dashboard/components/TracesBarListCard";
import { ModelCostTableCard } from "@/src/features/dashboard/components/ModelCostTableCard";
import { ScoresTableCard } from "@/src/features/dashboard/components/ScoresTableCard";
import { TracesAndObservationsTimeSeriesCard } from "@/src/features/dashboard/components/TracesAndObservationsTimeSeriesCard";
import { ModelUsageCard } from "@/src/features/dashboard/components/ModelUsageCard";
import { UserConsumptionCard } from "@/src/features/dashboard/components/UserConsumptionCard";
import { ScoresCard } from "@/src/features/dashboard/components/ScoresCard";
import { LatencyTableCard } from "@/src/features/dashboard/components/LatencyTableCard";
import { GenerationLatencyCard } from "@/src/features/dashboard/components/GenerationLatencyCard";
import { ScoreAnalytics } from "@/src/features/dashboard/components/score-analytics/ScoreAnalytics";

/**
 * Props bag a "preset" dashboard placement is rendered with. Derived by
 * PresetDashboardWidget from the surrounding dashboard's state (time range,
 * filters, scheduler) so the registered Home cards receive the same props the
 * bespoke Home page used to pass them.
 */
export interface PresetWidgetContext {
  actions?: DataCardActions;
  projectId: string;
  /** Page-level filters WITHOUT the time window (time arrives as timestamps). */
  globalFilterState: FilterState;
  /** globalFilterState plus the time window as datetime filters — for legacy cards that expect it inline. */
  mergedFilterState: FilterState;
  fromTimestamp: Date;
  toTimestamp: Date;
  agg: DashboardDateRangeAggregationOption;
  isLoading: boolean;
  metricsVersion: ViewVersion;
  schedulerId?: string;
  /** Recharts sync group for legacy preset charts. */
  syncId: string;
  sync: {
    activeKey: string | undefined;
    onActiveKeyChange: (key: string | undefined) => void;
  };
  className: string;
}

/**
 * presetId → existing Home card component, rendered verbatim with its
 * existing data fetches (LFE-10693 phase 1: presets reuse today's queries
 * untouched). Keyed by the shared HomeDashboardPresetId union so this registry
 * and the curated Home dashboard definition cannot drift apart silently.
 */
const HOME_PRESETS: Record<
  HomeDashboardPresetId,
  (ctx: PresetWidgetContext) => ReactNode
> = {
  "home-traces": (ctx) => (
    <TracesBarListCard
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
    />
  ),
  "home-model-costs": (ctx) => (
    <ModelCostTableCard
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
    />
  ),
  "home-scores-table": (ctx) => (
    <ScoresTableCard
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.mergedFilterState}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
    />
  ),
  "home-traces-obs-time-series": (ctx) => (
    <TracesAndObservationsTimeSeriesCard
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      agg={ctx.agg}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
      syncId={ctx.syncId}
      sync={ctx.sync}
    />
  ),
  "home-model-usage": (ctx) => (
    <ModelUsageCard
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.mergedFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      userAndEnvFilterState={ctx.globalFilterState}
      agg={ctx.agg}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
      syncId={ctx.syncId}
      sync={ctx.sync}
    />
  ),
  "home-users": (ctx) => (
    <UserConsumptionCard
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
    />
  ),
  "home-chart-scores": (ctx) => (
    <ScoresCard
      actions={ctx.actions}
      className={ctx.className}
      agg={ctx.agg}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
      syncId={ctx.syncId}
      sync={ctx.sync}
    />
  ),
  "home-latency-table-traces": (ctx) => (
    <LatencyTableCard
      kind="traces"
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
    />
  ),
  "home-latency-table-generations": (ctx) => (
    <LatencyTableCard
      kind="generations"
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
    />
  ),
  "home-latency-table-observations": (ctx) => (
    <LatencyTableCard
      kind="observations"
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
    />
  ),
  "home-generation-latency": (ctx) => (
    <GenerationLatencyCard
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      agg={ctx.agg}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
      syncId={ctx.syncId}
      sync={ctx.sync}
    />
  ),
  "home-score-analytics": (ctx) => (
    <ScoreAnalytics
      actions={ctx.actions}
      className={ctx.className}
      agg={ctx.agg}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
      syncId={ctx.syncId}
      sync={ctx.sync}
    />
  ),
};

type HomePresetMetadata = {
  name: string;
  description: string;
  illustration: string;
};

/**
 * Display metadata for the preset picker (Add Widget dialog). `illustration`
 * keys into ChartTypeIllustration. `v2` overrides the label for a card that
 * measures something else on the v2 read path.
 */
const HOME_PRESET_METADATA: Record<
  HomeDashboardPresetId,
  HomePresetMetadata & {
    v2?: Pick<HomePresetMetadata, "name" | "description">;
  }
> = {
  "home-traces": {
    name: "Trace",
    description: "전체 Trace 수와 많이 나온 Trace 이름",
    illustration: "HORIZONTAL_BAR",
  },
  "home-model-costs": {
    name: "모델 비용",
    description: "모델별 비용과 Token 사용량",
    illustration: "PIVOT_TABLE",
  },
  "home-scores-table": {
    name: "점수",
    description: "이름별 점수 개수와 평균",
    illustration: "PIVOT_TABLE",
  },
  "home-traces-obs-time-series": {
    name: "시간별 Trace와 Observation",
    description: "Trace와 Observation 탭으로 나눠 보는 사용량",
    illustration: "BAR_TIME_SERIES",
  },
  "home-model-usage": {
    name: "모델 사용량",
    description: "모델별 · 종류별 비용과 사용량의 시간 흐름",
    illustration: "AREA_TIME_SERIES",
  },
  "home-users": {
    name: "사용자별 사용량",
    description: "사용자별 Token 비용과 Trace 수",
    illustration: "HORIZONTAL_BAR",
  },
  "home-chart-scores": {
    name: "시간별 점수",
    description: "점수별 이동 평균",
    illustration: "LINE_TIME_SERIES",
  },
  "home-latency-table-traces": {
    name: "Trace가 걸린 시간의 백분위",
    description: "Trace 이름별 걸린 시간(p50–p99)",
    illustration: "PIVOT_TABLE",
    v2: {
      name: "맨 위 Observation이 걸린 시간의 백분위",
      description: "Trace 이름별 맨 위 Observation이 걸린 시간(p50–p99)",
    },
  },
  "home-latency-table-generations": {
    name: "Generation이 걸린 시간의 백분위",
    description: "Generation 이름별 걸린 시간(p50–p99)",
    illustration: "PIVOT_TABLE",
  },
  "home-latency-table-observations": {
    name: "Observation이 걸린 시간의 백분위",
    description: "Observation 종류와 이름별 걸린 시간(p50–p99)",
    illustration: "PIVOT_TABLE",
  },
  "home-generation-latency": {
    name: "모델이 걸린 시간",
    description: "LLM별 걸린 시간의 백분위. 백분위마다 탭으로 나눕니다",
    illustration: "LINE_TIME_SERIES",
  },
  "home-score-analytics": {
    name: "점수 분석",
    description: "고른 점수마다 차트와 분포",
    illustration: "HISTOGRAM",
  },
};

export function getHomePresetMetadata(
  presetId: HomeDashboardPresetId,
  version: ViewVersion,
): HomePresetMetadata {
  const { v2, ...metadata } = HOME_PRESET_METADATA[presetId];
  return version === "v2" && v2 ? { ...metadata, ...v2 } : metadata;
}

export function getHomePreset(
  presetId: string,
): ((ctx: PresetWidgetContext) => ReactNode) | undefined {
  return (
    HOME_PRESETS as Record<
      string,
      ((ctx: PresetWidgetContext) => ReactNode) | undefined
    >
  )[presetId];
}
