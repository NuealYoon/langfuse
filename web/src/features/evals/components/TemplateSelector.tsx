/* eslint-disable @repo/no-style-props, @repo/no-abstracted-overlay-trigger, @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { type EvalTemplate } from "@langfuse/shared";

import {
  CheckIcon,
  Cog,
  ExternalLink,
  AlertCircle,
  ExternalLinkIcon,
} from "@langfuse/icons";
import { DropdownIndicator } from "@/src/components/design-system/DropdownIndicator/DropdownIndicator";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/components/ui/popover";
import {
  InputCommand,
  InputCommandEmpty,
  InputCommandGroup,
  InputCommandInput,
  InputCommandItem,
  InputCommandList,
  InputCommandSeparator,
} from "@/src/components/ui/input-command";
import { cn } from "@/src/utils/tailwind";
import { Button } from "@/src/components/ui/button";
import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { useExperimentEvaluatorSelection } from "@/src/features/experiments/hooks/useExperimentEvaluatorSelection";
import { useTemplatesValidation } from "@/src/features/evals/hooks/useTemplatesValidation";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/src/components/ui/tooltip";
import { useSingleTemplateValidation } from "@/src/features/evals/hooks/useSingleTemplateValidation";
import { getMaintainer } from "@/src/features/evals/utils/typeHelpers";
import { MaintainerTooltip } from "@/src/features/evals/components/MaintainerTooltip";
import { env } from "@/src/env.mjs";
import { useIsCodeEvalEnabled } from "@/src/features/evals/hooks/useIsCodeEvalEnabled";
import { shouldShowEvalTemplate } from "@/src/features/evals/utils/code-eval-template-utils";
import { getEvalTemplateFamilyKey } from "@/src/features/evals/utils/eval-template-family";
import { FeatureReleaseStatus } from "@/src/components/design-system/FeatureReleaseStatus/FeatureReleaseStatus";

type TemplateSelectorProps = {
  projectId: string;
  datasetId: string;
  evalTemplates: EvalTemplate[];
  disabled?: boolean;
  onConfigureTemplate?: (templateId: string) => void;
  onSelectEvaluator?: (templateId: string) => void;
  className?: string;
};

export const TemplateSelector = ({
  projectId,
  datasetId,
  evalTemplates,
  onConfigureTemplate,
  onSelectEvaluator,
  className,
  disabled = false,
}: TemplateSelectorProps) => {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [search, setSearch] = useState("");
  const codeEvalCapabilities = useIsCodeEvalEnabled();
  const visibleEvalTemplates = evalTemplates.filter((template) =>
    shouldShowEvalTemplate(template, codeEvalCapabilities),
  );
  const {
    existingEvaluators,
    isTemplateActive,
    isTemplateInactive,
    handleRowClick,
  } = useExperimentEvaluatorSelection({
    projectId: projectId,
    datasetId: datasetId,
    onSelectEvaluator,
  });
  const activeEvaluators = Object.values(existingEvaluators).filter(
    (evaluator) => evaluator.isActive,
  );

  // Validation for templates requiring default model
  const { isTemplateValid, hasDefaultModel } = useTemplatesValidation({
    projectId: projectId,
    selectedTemplateIds: activeEvaluators.map(
      (evaluator) => evaluator.evalTemplateId,
    ),
  });

  // latestTemplates already returns one row per evaluator family.
  const groupedTemplates = visibleEvalTemplates.reduce(
    (acc, template) => {
      const group = template.projectId ? "custom" : "langfuse";
      acc[group][getEvalTemplateFamilyKey(template)] = template;
      return acc;
    },
    {
      langfuse: {} as Record<string, EvalTemplate>,
      custom: {} as Record<string, EvalTemplate>,
    },
  );

  // Filter templates based on search
  const filteredTemplates = {
    langfuse: Object.entries(groupedTemplates.langfuse)
      .filter(([, template]) =>
        template.name.toLowerCase().includes(search.toLowerCase()),
      )
      .sort(([, templateA], [, templateB]) => {
        // Get partners
        const partnerA = templateA.partner;
        const partnerB = templateB.partner;

        // No partner comes before partner
        if (!partnerA && partnerB) return -1;
        if (partnerA && !partnerB) return 1;

        // Sort by name within each group
        return templateA.name.localeCompare(templateB.name);
      }),
    custom: Object.entries(groupedTemplates.custom)
      .filter(([, template]) =>
        template.name.toLowerCase().includes(search.toLowerCase()),
      )
      .sort(([, a], [, b]) => a.name.localeCompare(b.name)),
  };

  const hasResults =
    filteredTemplates.langfuse.length > 0 ||
    filteredTemplates.custom.length > 0;

  // Handle cog button click - configure template
  const handleConfigureTemplate = (e: MouseEvent, templateId: string) => {
    e.stopPropagation();

    // Check if this template requires a default model
    if (!isTemplateValid(templateId)) {
      // If it requires a default model and none is set, show a warning instead
      return;
    }

    if (onConfigureTemplate) {
      onConfigureTemplate(templateId);
    }
  };

  const { isTemplateInvalid } = useSingleTemplateValidation({
    projectId: projectId,
  });

  const triggerLabel =
    activeEvaluators.length > 0
      ? `켜진 평가자 ${activeEvaluators.length}개`
      : "평가자 고르기";

  return (
    <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          // eslint-disable-next-line jsx-a11y/role-has-required-aria-props
          role="combobox"
          aria-expanded={isPopoverOpen}
          className={cn(
            "w-full justify-between gap-2 px-2 font-normal",
            className,
          )}
        >
          <div className="flex items-center gap-1 overflow-hidden">
            <span className="mr-1 truncate" title={triggerLabel}>
              {triggerLabel}
            </span>
          </div>
          <DropdownIndicator />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0" align="start">
        <InputCommand>
          <InputCommandInput
            placeholder="평가자 찾기…"
            className="h-9"
            value={search}
            onValueChange={setSearch}
            variant="bottom"
          />
          <div
            tabIndex={0}
            className="overflow-y-auto focus:outline-hidden"
            style={{ maxHeight: "300px" }}
          >
            <InputCommandList className="max-h-full overflow-visible overflow-x-hidden">
              {!hasResults && (
                <InputCommandEmpty>평가자가 없습니다.</InputCommandEmpty>
              )}

              {filteredTemplates.custom.length > 0 && (
                <>
                  <InputCommandGroup
                    heading="직접 만든 평가자"
                    className="max-h-full"
                  >
                    {filteredTemplates.custom.map(([familyKey, template]) => {
                      const isActive = isTemplateActive(familyKey);
                      const isInactive = isTemplateInactive(familyKey);
                      const isInvalid = isTemplateInvalid(template);
                      const isLegacy =
                        existingEvaluators[familyKey]?.targetObject ===
                        "dataset";

                      return (
                        <InputCommandItem
                          key={`custom-${familyKey}`}
                          onSelect={() => {
                            handleRowClick(template.id, familyKey);
                          }}
                          disabled={isInvalid || disabled}
                        >
                          {isActive ? (
                            <CheckIcon size="base" __rawClassName="mr-2" />
                          ) : (
                            <div className="mr-2 h-4 w-4" />
                          )}
                          {template.name}
                          {isLegacy && (
                            <span className="ml-2">
                              <FeatureReleaseStatus status="legacy" />
                            </span>
                          )}
                          {isInvalid && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <AlertCircle
                                  size="base"
                                  __rawClassName="ml-1 text-yellow-500"
                                />
                              </TooltipTrigger>
                              <TooltipContent className="max-h-[50dvh] overflow-y-auto text-xs break-normal whitespace-normal">
                                <p>프로젝트의 평가 모델이 필요합니다</p>
                                <Link
                                  href={`/project/${projectId}/evals/default-model`}
                                  className="mt-2 flex items-center gap-1 text-blue-600 hover:underline"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <ExternalLinkIcon size="base" />
                                  기본 모델 정하기
                                </Link>
                              </TooltipContent>
                            </Tooltip>
                          )}
                          {isInactive && (
                            <div
                              title="전에 썼지만 지금은 멈춘 평가자입니다. 이 평가 실행에서 나온 출력에는 실행되지 않습니다. 원하면 다시 켤 수 있습니다"
                              className="text-muted-foreground ml-2 text-xs"
                            >
                              멈춤
                            </div>
                          )}
                          {isActive && (
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              onClick={(e) =>
                                handleConfigureTemplate(
                                  e,
                                  existingEvaluators[familyKey]
                                    ?.evalTemplateId ?? template.id,
                                )
                              }
                              className="ml-auto"
                              title={
                                isInvalid
                                  ? "기본 모델을 먼저 정하세요"
                                  : "평가자 설정"
                              }
                              disabled={isInvalid || disabled}
                            >
                              <Cog size="sm" color="default" />
                            </Button>
                          )}
                        </InputCommandItem>
                      );
                    })}
                  </InputCommandGroup>
                  {filteredTemplates.custom.length > 0 && (
                    <InputCommandSeparator />
                  )}
                </>
              )}

              {filteredTemplates.langfuse.length > 0 && (
                <InputCommandGroup
                  heading="Langfuse가 관리하는 평가자"
                  className="max-h-full min-h-0"
                >
                  {filteredTemplates.langfuse.map(([familyKey, template]) => {
                    const isActive = isTemplateActive(familyKey);
                    const isInactive = isTemplateInactive(familyKey);
                    const isInvalid = isTemplateInvalid(template);
                    const isLegacy =
                      existingEvaluators[familyKey]?.targetObject === "dataset";

                    return (
                      <InputCommandItem
                        key={`langfuse-${familyKey}`}
                        onSelect={() => {
                          handleRowClick(template.id, familyKey);
                        }}
                        disabled={isInvalid || disabled}
                      >
                        {isActive ? (
                          <CheckIcon size="base" __rawClassName="mr-2" />
                        ) : (
                          <div className="mr-2 h-4 w-4" />
                        )}
                        <div className="mr-1">{template.name}</div>
                        <MaintainerTooltip
                          maintainer={getMaintainer(template)}
                        />
                        {isLegacy && (
                          <span className="ml-2">
                            <FeatureReleaseStatus status="legacy" />
                          </span>
                        )}
                        {isInvalid && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <AlertCircle
                                size="base"
                                __rawClassName="ml-1 text-yellow-500"
                              />
                            </TooltipTrigger>
                            <TooltipContent className="max-h-[50dvh] overflow-y-auto text-xs break-normal whitespace-normal">
                              <p>프로젝트의 평가 모델이 필요합니다</p>
                              <Link
                                href={`/project/${projectId}/evals/default-model`}
                                className="mt-2 flex items-center gap-1 text-blue-600 hover:underline"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <ExternalLinkIcon size="base" />
                                기본 모델 정하기
                              </Link>
                            </TooltipContent>
                          </Tooltip>
                        )}
                        {isInactive && (
                          <div
                            title="전에 썼지만 지금은 멈춘 평가자입니다. 이 평가 실행에서 나온 출력에는 실행되지 않습니다. 원하면 다시 켤 수 있습니다"
                            className="text-muted-foreground ml-2 text-xs"
                          >
                            멈춤
                          </div>
                        )}
                        {isActive && (
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            className="ml-auto"
                            onClick={(e) =>
                              handleConfigureTemplate(
                                e,
                                existingEvaluators[familyKey]?.evalTemplateId ??
                                  template.id,
                              )
                            }
                            title={
                              isInvalid
                                ? "기본 모델을 먼저 정하세요"
                                : "평가자 설정"
                            }
                            disabled={isInvalid || disabled}
                          >
                            <Cog size="sm" color="default" />
                          </Button>
                        )}
                      </InputCommandItem>
                    );
                  })}
                </InputCommandGroup>
              )}

              <InputCommandSeparator alwaysRender />
              <InputCommandGroup forceMount>
                <InputCommandItem
                  onSelect={() => {
                    if (disabled) return;
                    window.open(
                      `${env.NEXT_PUBLIC_BASE_PATH ?? ""}/project/${projectId}/evals/templates/new`,
                      "_blank",
                    );
                  }}
                >
                  평가자 직접 만들기
                  <ExternalLink size="base" __rawClassName="ml-auto" />
                </InputCommandItem>
                {!hasDefaultModel && (
                  <InputCommandItem
                    onSelect={() => {
                      if (disabled) return;
                      window.open(
                        `${env.NEXT_PUBLIC_BASE_PATH ?? ""}/project/${projectId}/evals/default-model`,
                        "_blank",
                      );
                    }}
                  >
                    기본 모델 정하기
                    <ExternalLink size="base" __rawClassName="ml-auto" />
                  </InputCommandItem>
                )}
              </InputCommandGroup>
            </InputCommandList>
          </div>
        </InputCommand>
      </PopoverContent>
    </Popover>
  );
};

TemplateSelector.displayName = "TemplateSelector";
