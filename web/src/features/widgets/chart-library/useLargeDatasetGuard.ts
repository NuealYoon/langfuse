import { useState } from "react";

export const LARGE_DATASET_CONFIRMATION = {
  type: "confirmation" as const,
  title: "자료가 많습니다",
  description:
    "이 차트에는 서로 다른 점이 2,000개보다 많습니다. 그리는 데 오래 걸리거나 브라우저가 멈출 수 있습니다. 필터를 더 걸거나 나누는 기준을 더 크게 잡아 점의 수를 줄이세요.",
  actionLabel: "알겠습니다. 차트를 그립니다",
};

export function useLargeDatasetGuard(
  pointCount: number,
  overrideWarning: boolean,
) {
  const [forceRender, setForceRender] = useState(overrideWarning);
  return {
    shouldWarn: pointCount > 2000 && !forceRender,
    proceed: () => setForceRender(true),
  };
}
