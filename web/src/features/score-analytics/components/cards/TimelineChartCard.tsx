/* eslint-disable no-nested-ternary */
import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Tabs } from "@/src/components/design-system/Tabs/Tabs";
import { useScoreAnalytics } from "../ScoreAnalyticsProvider";
import { ScoreTimeSeriesChart } from "../charts/ScoreTimeSeriesChart";
import { SamplingDetailsHoverCard } from "../SamplingDetailsHoverCard";
import {
  getScoreCategoryColors,
  getScoreBooleanColors,
} from "@/src/features/score-analytics/lib/color-scales";
import { Spinner } from "@/src/components/design-system/Spinner/Spinner";

const INTERVAL_UNIT_LABELS = {
  second: "초",
  minute: "분",
  hour: "시간",
  day: "일",
  week: "주",
  month: "개월",
  year: "년",
};

type TimelineTab = "score1" | "score2" | "all" | "matched";

/**
 * TimelineChartCard - Smart card component for displaying score trends over time
 *
 * Consumes ScoreAnalyticsProvider context and displays:
 * - Time series line/area charts
 * - Tabs: Score 1 / Score 2 / All / Matched (two-score mode only)
 * - Auto-selects appropriate chart based on data type
 *
 * Handles:
 * - Loading states
 * - Empty states
 * - Single vs two-score modes
 * - Numeric vs categorical data types
 */
export function TimelineChartCard() {
  const { data, isLoading, params, colorMappings, getColorForScore } =
    useScoreAnalytics();
  const [activeTab, setActiveTab] = useState<TimelineTab>("all");

  // Calculate overall average for numeric data (for description)
  // Note: useMemo must be called before any early returns (React hooks rule)
  const overallAverage = useMemo(() => {
    if (!data || data.metadata.dataType !== "NUMERIC") return null;

    const timeSeries = data.timeSeries.numeric.all;
    if (timeSeries.length === 0) return 0;

    const validValues = timeSeries
      .map((t) => t.avg1)
      .filter((v): v is number => v !== null);
    if (validValues.length === 0) return 0;

    return validValues.reduce((sum, v) => sum + v, 0) / validValues.length;
  }, [data]);

  // Determine which data to show based on active tab
  // Note: useMemo must be called before any early returns (React hooks rule)
  const chartData = useMemo<
    | Array<{
        timestamp: Date;
        avg1: number | null;
        avg2: number | null;
        count: number;
      }>
    | Array<{
        timestamp: Date;
        category: string;
        count: number;
      }>
  >(() => {
    if (!data) return [];

    const { timeSeries, metadata } = data;
    const { dataType } = metadata;

    if (dataType !== "NUMERIC") {
      // Categorical logic: Use merged "all" and "allMatched" data with namespaced categories
      return activeTab === "score1"
        ? timeSeries.categorical.score1
        : activeTab === "score2"
          ? timeSeries.categorical.score2
          : activeTab === "all"
            ? timeSeries.categorical.all // Merged score1+score2 with namespaced categories
            : timeSeries.categorical.allMatched; // Merged matched data with namespaced categories
    }

    // Numeric: Transform data based on active tab
    const sourceData =
      activeTab === "matched"
        ? timeSeries.numeric.matched
        : timeSeries.numeric.all;

    if (activeTab === "score1") {
      // Return only score1 data (avg1)
      return sourceData.map((item) => ({
        timestamp: item.timestamp,
        avg1: item.avg1 as number | null,
        avg2: null as number | null, // Explicitly null to show single line
        count: item.count as number,
      }));
    }

    if (activeTab === "score2") {
      // Return only score2 data, but map avg2 → avg1 for chart rendering
      return sourceData.map((item) => ({
        timestamp: item.timestamp,
        avg1: item.avg2 as number | null, // Map score2 data to avg1 field
        avg2: null as number | null, // Explicitly null to show single line
        count: item.count as number,
      }));
    }

    // "all" or "matched" tabs: return both scores
    return sourceData as Array<{
      timestamp: Date;
      avg1: number | null;
      avg2: number | null;
      count: number;
    }>;
  }, [data, activeTab]);

  // Derive colors based on active tab and data type
  // Note: useMemo must be called before any early returns (React hooks rule)
  const chartColors = useMemo(() => {
    if (!data) return colorMappings;

    const { dataType } = data.metadata;

    // Numeric charts
    if (dataType === "NUMERIC") {
      if (activeTab === "score1") {
        // Visual slot 1, but score1's color
        return { score1: getColorForScore(1) };
      }
      if (activeTab === "score2") {
        // Visual slot 1, but score2's color (this is the key!)
        return { score1: getColorForScore(2) };
      }
      // "all" or "matched" tabs
      return {
        score1: getColorForScore(1),
        score2: getColorForScore(2),
      };
    }

    // Categorical/Boolean charts on individual tabs - regenerate colors for that specific score
    if (dataType === "CATEGORICAL" || dataType === "BOOLEAN") {
      if (activeTab === "score1" && data.distribution.categories) {
        // Regenerate colors for score1 only to avoid collision with score2
        const categoryColors =
          dataType === "CATEGORICAL"
            ? getScoreCategoryColors(1, data.distribution.categories)
            : getScoreBooleanColors(1);
        return categoryColors;
      }
      if (activeTab === "score2" && data.distribution.score2Categories) {
        // Regenerate colors for score2 only to avoid collision with score1
        const categoryColors =
          dataType === "CATEGORICAL"
            ? getScoreCategoryColors(2, data.distribution.score2Categories)
            : getScoreBooleanColors(2);
        return categoryColors;
      }
    }

    // "all" or "matched" tabs - return full colorMappings with namespaced keys
    return colorMappings;
  }, [activeTab, data, colorMappings, getColorForScore]);

  // Build description
  // Note: useMemo must be called before any early returns (React hooks rule)
  const description = useMemo(() => {
    if (!data) return "";

    const { metadata, statistics } = data;
    const { mode, dataType } = metadata;
    const { interval } = params;
    const parts: string[] = [];

    // Interval description
    parts.push(
      `${interval.count}${INTERVAL_UNIT_LABELS[interval.unit]}마다의 ${dataType === "NUMERIC" ? "평균" : "개수"}`,
    );

    // Overall average for numeric
    if (
      dataType === "NUMERIC" &&
      overallAverage !== null &&
      overallAverage > 0
    ) {
      parts.push(`전체 평균: ${overallAverage.toFixed(3)}`);
    }

    // Matched count for two-score mode
    if (mode === "two" && statistics.comparison) {
      if (activeTab === "matched") {
        parts.push(
          `짝이 맞는 것 ${statistics.comparison.matchedCount.toLocaleString()}개`,
        );
      }
    }

    return parts.join(" | ");
  }, [data, overallAverage, activeTab, params]);

  // Loading state
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>시간별 흐름</CardTitle>
          <CardDescription>차트를 불러오는 중...</CardDescription>
        </CardHeader>
        <CardContent className="flex h-[340px] grow items-center justify-center">
          <Spinner size="xl" variant="muted" />
        </CardContent>
      </Card>
    );
  }

  // No data state
  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>시간별 흐름</CardTitle>
          <CardDescription>자료가 없습니다</CardDescription>
        </CardHeader>
        <CardContent className="text-muted-foreground flex h-[340px] items-center justify-center text-sm">
          점수를 고르면 흐름을 볼 수 있습니다
        </CardContent>
      </Card>
    );
  }

  const { metadata } = data;
  const { mode, dataType } = metadata;
  const { score1, score2 } = params;

  const hasData = chartData.length > 0;
  const showTabs = mode === "two";

  // Build full tab labels for title attribute (hover tooltip)
  const score1FullLabel =
    score1.name === score2?.name
      ? `${score1.source} · ${score1.name}`
      : score1.name;

  const score2FullLabel = (() => {
    if (score2) {
      if (score2.name === score1.name) {
        return `${score2.source} · ${score2.name}`;
      }
      return score2.name;
    }
    return "점수 2";
  })();

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2">
                시간별 흐름
                {data.samplingMetadata.isSampled && (
                  <SamplingDetailsHoverCard
                    samplingMetadata={data.samplingMetadata}
                    showLabel
                  />
                )}
              </CardTitle>
              <CardDescription>{description}</CardDescription>
            </div>
          </div>
          {showTabs && (
            <Tabs
              value={activeTab}
              onValueChange={(v) => setActiveTab(v as TimelineTab)}
            >
              <Tabs.List variant="inset" size="md">
                <Tabs.Trigger value="score1" label={score1FullLabel} />
                <Tabs.Trigger value="score2" label={score2FullLabel} />
                <Tabs.Trigger value="all" label="모두" />
                <Tabs.Trigger value="matched" label="짝이 맞는 것" />
              </Tabs.List>
            </Tabs>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex h-[340px] flex-col pl-1">
        {hasData ? (
          <ScoreTimeSeriesChart
            data={chartData}
            dataType={dataType}
            score1Name={
              activeTab === "score1"
                ? `${score1.name} (${score1.source})`
                : activeTab === "score2" && score2
                  ? `${score2.name} (${score2.source})`
                  : `${score1.name} (${score1.source})`
            }
            score2Name={
              activeTab === "score1" || activeTab === "score2"
                ? undefined
                : mode === "two" && score2
                  ? `${score2.name} (${score2.source})`
                  : undefined
            }
            colors={chartColors}
          />
        ) : (
          <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
            고른 기간에 시간별 자료가 없습니다
          </div>
        )}
      </CardContent>
    </Card>
  );
}
