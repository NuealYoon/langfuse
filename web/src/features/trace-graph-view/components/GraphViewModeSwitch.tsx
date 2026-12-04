import React from "react";
import { Combine, Route, type IconComponent } from "@langfuse/icons";

import { Tabs } from "@/src/components/design-system/Tabs/Tabs";
import { type GraphViewMode } from "../types";

/**
 * Segmented mode switch overlaid on the graph canvas.
 */
const MODES: {
  mode: GraphViewMode;
  icon: IconComponent;
  label: string;
  title: string;
}[] = [
  {
    mode: "aggregated",
    icon: Combine,
    label: "묶어 보기",
    title: "되풀이된 단계를 점 하나로 묶어 전체 모양을 봅니다",
  },
  {
    mode: "expanded",
    icon: Route,
    label: "펼쳐 보기",
    title: "호출 하나하나를 실행한 순서대로 보여 줍니다",
  },
];

export function GraphViewModeSwitch({
  value,
  onChange,
}: {
  value: GraphViewMode;
  onChange: (mode: GraphViewMode) => void;
}) {
  return (
    <div className="bg-background/80 rounded-md backdrop-blur">
      <Tabs
        value={value}
        onValueChange={(mode) => onChange(mode as GraphViewMode)}
      >
        <Tabs.List variant="inset" size="md" aria-label="그래프 보기">
          {MODES.map(({ mode, icon: Icon, label, title }) => (
            <Tabs.Trigger key={mode} value={mode} title={title}>
              <Icon aria-hidden="true" size="base" />
              {/* Icons only on narrow canvases so the switch never collides
                  with the zoom stack. */}
              <span className="@max-[340px]/graphcanvas:sr-only">{label}</span>
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </Tabs>
    </div>
  );
}
