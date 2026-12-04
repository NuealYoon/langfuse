import { useStore } from "zustand";

import { Slider } from "@/src/components/ui/Slider";
import { InfoTooltip } from "@/src/components/ui/InfoTooltip/InfoTooltip";
import {
  SAMPLING_SLIDER_MIN,
  SAMPLING_SLIDER_STEP,
} from "@/src/features/evals/v2/constants/ruleSampling";
import type { RuleSetupStore } from "@/src/features/evals/v2/types/rules";

export function RuleSamplingSection({
  store,
  description = "조건에 맞는 Observation 중 이 규칙으로 평가할 비율을 정하세요.",
  tooltip = "조건에 맞는 Observation 중 평가할 비율입니다. 낮출수록 평가 횟수와 비용이 줄어듭니다.",
}: {
  store: RuleSetupStore;
  description?: string;
  tooltip?: string;
}) {
  const sampling = useStore(store, (state) => state.sampling);
  const setSampling = useStore(store, (state) => state.actions.setSampling);

  return (
    <section className="mt-2 max-w-xl space-y-2">
      <div>
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-bold">표본 비율</h3>
          <InfoTooltip label="표본 비율 설명">{tooltip}</InfoTooltip>
        </div>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
      <Slider
        min={SAMPLING_SLIDER_MIN}
        max={1}
        step={SAMPLING_SLIDER_STEP}
        value={[sampling]}
        showInput
        displayAsPercentage
        onValueChange={(value) => setSampling(value[0] ?? sampling)}
      />
    </section>
  );
}
