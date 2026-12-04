import { EvaluatorRecommendedCard } from "@/src/features/evals/v2/components/EvaluatorRecommendedCard/EvaluatorRecommendedCard";
import { EvaluatorRecommendedCards } from "@/src/features/evals/v2/components/EvaluatorRecommendedCards/EvaluatorRecommendedCards";
import type { GalleryTemplate } from "@/src/features/evals/v2/types/templateGallery";

type EvaluatorsEmptyStateViewProps = {
  startingPoints: Extract<GalleryTemplate, { source: "managed" }>[];
  docsHref: string;
  onSelectTemplate: (template: GalleryTemplate) => void;
  onBrowseLibrary: () => void;
};

export function EvaluatorsEmptyStateView({
  startingPoints,
  docsHref,
  onSelectTemplate,
  onBrowseLibrary,
}: EvaluatorsEmptyStateViewProps) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-8 pt-24 pb-8">
      <div className="mb-6 max-w-2xl text-center">
        <h2 className="mb-2 text-2xl font-bold">Trace로 품질을 확인하세요</h2>
        <p className="text-muted-foreground text-base">
          운영 Trace와 평가 실행에 LLM-as-a-judge · 판정 모델 · 코드로 점수를
          매깁니다.{" "}
          <a
            href={docsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground whitespace-nowrap underline underline-offset-2"
          >
            평가자가 하는 일 보기
          </a>
        </p>
      </div>

      <div className="flex w-full flex-col gap-8">
        <EvaluatorRecommendedCards label="처음 쓰기 좋은 틀">
          {startingPoints.map((template) => (
            <EvaluatorRecommendedCard
              key={template.key}
              template={template}
              onSelect={onSelectTemplate}
            />
          ))}
        </EvaluatorRecommendedCards>
        <button
          type="button"
          onClick={onBrowseLibrary}
          className="text-link hover:text-link-hover w-fit self-center text-base"
        >
          모든 틀을 보거나 처음부터 만들기
        </button>
      </div>
    </div>
  );
}
