import type { ReactNode } from "react";

import { SectionHeader } from "@/src/features/evals/v2/components/Evaluators/Testing/components/SectionHeader/SectionHeader";

export function TestSection({ content }: { content: ReactNode }) {
  return (
    <section className="flex shrink-0 flex-col gap-2">
      <SectionHeader
        title="평가자 시험"
        meta={null}
        description={null}
        tooltip="고른 Observation에 평가자를 실행해 점수를 제대로 매기는지 확인합니다."
        trailing={null}
      />
      {content}
    </section>
  );
}
