/* eslint-disable no-nested-ternary, react/no-unstable-nested-components */
import { useMemo } from "react";
import {
  observationVariableMappingList,
  type ObservationVariableMapping,
} from "@langfuse/shared";
import { type RouterOutputs } from "@/src/utils/api";
import { Button } from "@/src/components/ui/button";
import { Card, CardContent } from "@/src/components/ui/card";
import { BadgeShell } from "@/src/components/design-system/Badge/Badge";
import { Checkbox } from "@/src/components/design-system/Checkbox/Checkbox";
import { Input } from "@/src/components/ui/input";
import { EvaluatorPromptPreview } from "./EvaluatorPromptPreview";
import { renderPromptPreviewFromObservation } from "./utils";
import { Eye, X } from "@langfuse/icons";

export type BatchEvaluator = {
  id: string;
  scoreName: string;
  variableMapping: ObservationVariableMapping[];
  prompt: string | null;
};
type EventPreview = RouterOutputs["events"]["batchIO"][number];

type EvaluatorSelectionStepProps = {
  eligibleEvaluators: BatchEvaluator[];
  selectedEvaluators: BatchEvaluator[];
  isQueryLoading: boolean;
  isQueryError: boolean;
  queryErrorMessage: string | undefined;
  previewObservation: EventPreview | undefined;
  isPreviewLoading: boolean;
  selectedEvaluatorIds: string[];
  evaluatorSearchQuery: string;
  onSearchQueryChange: (query: string) => void;
  onToggleEvaluator: (evaluatorId: string) => void;
};

export function EvaluatorSelectionStep(props: EvaluatorSelectionStepProps) {
  const {
    eligibleEvaluators,
    selectedEvaluators,
    isQueryLoading,
    isQueryError,
    queryErrorMessage,
    previewObservation,
    isPreviewLoading,
    selectedEvaluatorIds,
    evaluatorSearchQuery,
    onSearchQueryChange,
    onToggleEvaluator,
  } = props;

  const filteredEvaluators = useMemo(() => {
    const normalizedSearch = evaluatorSearchQuery.trim().toLowerCase();
    const filtered = normalizedSearch
      ? eligibleEvaluators.filter((evaluator) =>
          evaluator.scoreName.toLowerCase().includes(normalizedSearch),
        )
      : eligibleEvaluators;

    return [...filtered].sort((a, b) =>
      a.scoreName.localeCompare(b.scoreName, undefined, {
        sensitivity: "base",
      }),
    );
  }, [eligibleEvaluators, evaluatorSearchQuery]);

  const getPromptPreview = (evaluator: BatchEvaluator) => {
    if (isPreviewLoading) {
      return "미리 보기를 불러오는 중...";
    }

    if (!previewObservation) {
      return "지금 고른 것은 미리 볼 수 없습니다.";
    }

    const mappingResult = observationVariableMappingList.safeParse(
      evaluator.variableMapping,
    );

    if (!mappingResult.success) {
      return "평가자의 연결이 올바르지 않아 미리 볼 수 없습니다.";
    }

    return renderPromptPreviewFromObservation({
      prompt: evaluator.prompt,
      variableMapping: mappingResult.data,
      observation: previewObservation,
    });
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex min-h-0 flex-1 flex-col">
        {isQueryLoading ? (
          <p className="text-muted-foreground text-sm">
            평가자를 불러오는 중...
          </p>
        ) : isQueryError ? (
          <Card>
            <CardContent className="text-destructive p-4 text-sm">
              평가자를 불러오지 못했습니다: {queryErrorMessage}
            </CardContent>
          </Card>
        ) : eligibleEvaluators.length === 0 ? (
          <Card>
            <CardContent className="text-muted-foreground p-4 text-sm">
              평가자가 없습니다. 새로 만들면 여기에 보입니다.
            </CardContent>
          </Card>
        ) : (
          <div className="flex h-full min-h-0 flex-col gap-2">
            <div className="relative">
              <Input
                autoFocus
                className="pr-10"
                placeholder="평가자 찾기..."
                value={evaluatorSearchQuery}
                onChange={(event) =>
                  onSearchQueryChange(event.currentTarget.value)
                }
              />
              {evaluatorSearchQuery.length > 0 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="absolute top-1/2 right-1.5 h-7 w-7 -translate-y-1/2"
                  onClick={() => onSearchQueryChange("")}
                  aria-label="찾는 글 지우기"
                >
                  <X size="base" color="default" />
                </Button>
              ) : null}
            </div>

            <div className="px-1 pb-1">
              <div className="flex min-h-6 flex-wrap items-center gap-2">
                {selectedEvaluators.length > 0 ? (
                  selectedEvaluators.map((evaluator) => (
                    <EvaluatorPromptPreview
                      key={evaluator.id}
                      previewContent={getPromptPreview(evaluator)}
                      trigger={({ getTriggerProps }) => (
                        <div tabIndex={0} {...getTriggerProps()}>
                          <BadgeShell color="filled">
                            <span>{evaluator.scoreName}</span>
                            <button
                              type="button"
                              aria-label={`${evaluator.scoreName} 빼기`}
                              className="hover:bg-muted rounded p-0.5"
                              onClick={() => onToggleEvaluator(evaluator.id)}
                            >
                              <X size="sm" />
                            </button>
                          </BadgeShell>
                        </div>
                      )}
                    />
                  ))
                ) : (
                  <p className="text-muted-foreground text-xs">
                    고른 평가자가 없습니다
                  </p>
                )}
              </div>
            </div>

            {filteredEvaluators.length === 0 ? (
              <div className="flex min-h-0 flex-1 items-center justify-center rounded-md border">
                <p className="text-muted-foreground p-4 text-sm">
                  찾는 글에 맞는 평가자가 없습니다.
                </p>
              </div>
            ) : (
              <div className="min-h-0 flex-1 overflow-y-auto rounded-md border">
                {filteredEvaluators.map((item, index, array) => (
                  <div key={item.id}>
                    <div
                      className="hover:bg-muted/50 flex cursor-pointer items-center gap-2 px-2 py-1.5 transition-colors"
                      onClick={() => onToggleEvaluator(item.id)}
                    >
                      <p
                        className="min-w-0 flex-1 truncate text-sm font-bold"
                        title={item.scoreName}
                      >
                        {item.scoreName}
                      </p>
                      <EvaluatorPromptPreview
                        previewContent={getPromptPreview(item)}
                        trigger={({ getTriggerProps }) => (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="h-7 w-7"
                            {...getTriggerProps({
                              onMouseDown: (event) => {
                                event.preventDefault();
                                event.stopPropagation();
                              },
                              onClick: (event) => event.stopPropagation(),
                            })}
                            aria-label={`${item.scoreName} 미리 보기`}
                          >
                            <Eye size="base" color="default" />
                          </Button>
                        )}
                      />
                      <span className="mr-1">
                        <Checkbox
                          checked={selectedEvaluatorIds.includes(item.id)}
                          aria-label={`${item.scoreName} 고르기`}
                          onClick={(event) => event.stopPropagation()}
                          onCheckedChange={() => onToggleEvaluator(item.id)}
                        />
                      </span>
                    </div>
                    {index < array.length - 1 ? (
                      <div className="border-border/50 border-b" />
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
