"use client";

import { type ComponentProps } from "react";

import { SeriesChartCore } from "@/src/components/design-system/internal/charts/SeriesChartCore.pure";

export type {
  LineChartLegend,
  LineChartThreshold,
} from "@/src/components/design-system/internal/charts/SeriesChartCore.pure";

export function LineChart(
  props: ComponentProps<typeof SeriesChartCore> & {
    areaVariant?: never;
    areaStacked?: never;
  },
) {
  return <SeriesChartCore {...props} />;
}
