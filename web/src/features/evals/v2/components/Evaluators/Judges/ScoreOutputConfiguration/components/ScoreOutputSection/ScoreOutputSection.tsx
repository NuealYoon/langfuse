/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { useId, useState } from "react";
import { Plus, TriangleAlert } from "@langfuse/icons";
import { DropdownIndicator } from "@/src/components/design-system/DropdownIndicator/DropdownIndicator";

import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { cn } from "@/src/utils/tailwind";
import { Label } from "@/src/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  selectTriggerClassName,
} from "@/src/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/components/ui/popover";
import { ScoreDataTypeEnum } from "@langfuse/shared";
import { CategoryEditorPopover } from "./components/CategoryEditorPopover/CategoryEditorPopover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/src/components/ui/tooltip";
import { getScoreOutputValidation } from "@/src/features/evals/v2/fns/scoreOutput/getScoreOutputValidation";

import {
  type ScoreOutputChoice,
  type ScoreOutputDataType,
  type ScoreOutputSelectorState,
} from "@/src/features/evals/v2/scoreOutputTypes";

const DATA_TYPE_OPTIONS: { value: ScoreOutputDataType; label: string }[] = [
  { value: ScoreDataTypeEnum.NUMERIC, label: "숫자" },
  { value: ScoreDataTypeEnum.CATEGORICAL, label: "분류" },
  { value: ScoreDataTypeEnum.BOOLEAN, label: "참 · 거짓" },
];

// Two empty rows — the minimum a categorical score needs, ready for labels.
const DEFAULT_CHOICES: ScoreOutputChoice[] = [{ label: "" }, { label: "" }];
const DEFAULT_MIN_VALUE = "0";
const DEFAULT_MAX_VALUE = "1";

export type ScoreOutputConstraints = {
  dataTypes?: ScoreOutputDataType[];
  allowMultipleMatches?: boolean;
};

export function ScoreOutputSection({
  state,
  onChange,
  readOnly = false,
  constraints,
}: {
  state: ScoreOutputSelectorState;
  onChange: (next: ScoreOutputSelectorState) => void;
  readOnly?: boolean;
  constraints?: ScoreOutputConstraints;
}) {
  const boundsId = useId();
  const dataTypeOptions = constraints?.dataTypes
    ? DATA_TYPE_OPTIONS.filter((option) =>
        constraints.dataTypes?.includes(option.value),
      )
    : DATA_TYPE_OPTIONS;
  const allowMultipleMatches = constraints?.allowMultipleMatches ?? true;
  const [addCategoryOpen, setAddCategoryOpen] = useState(false);
  const [editingChoiceIndex, setEditingChoiceIndex] = useState<number | null>(
    null,
  );
  const [newChoice, setNewChoice] = useState<ScoreOutputChoice>({ label: "" });
  const { categoryWarnings } = getScoreOutputValidation(state);

  const handleDataTypeChange = (dataType: ScoreOutputDataType) => {
    onChange({
      ...state,
      dataType,
      shouldAllowMultipleMatches:
        dataType === ScoreDataTypeEnum.CATEGORICAL
          ? state.shouldAllowMultipleMatches
          : false,
      choices:
        dataType === ScoreDataTypeEnum.CATEGORICAL && state.choices.length === 0
          ? DEFAULT_CHOICES
          : state.choices,
      minValue:
        dataType === ScoreDataTypeEnum.NUMERIC && !state.minValue.trim()
          ? DEFAULT_MIN_VALUE
          : state.minValue,
      maxValue:
        dataType === ScoreDataTypeEnum.NUMERIC && !state.maxValue.trim()
          ? DEFAULT_MAX_VALUE
          : state.maxValue,
    });
  };

  const updateChoice = (index: number, next: Partial<ScoreOutputChoice>) => {
    const choices = [...state.choices];
    choices[index] = { ...choices[index], ...next };
    onChange({ ...state, choices });
  };

  const handleAddCategoryOpenChange = (open: boolean) => {
    if (open) setNewChoice({ label: "" });
    setAddCategoryOpen(open);
  };

  const addChoice = () => {
    onChange({
      ...state,
      choices: [...state.choices, newChoice],
    });
  };

  const minimum = state.minValue.trim();
  const maximum = state.maxValue.trim();
  const numericBoundsLabel = (() => {
    if (minimum && maximum) {
      return `${minimum} ~ ${maximum}`;
    }
    if (minimum) {
      return `${minimum} 이상`;
    }
    if (maximum) {
      return `${maximum} 이하`;
    }
    return "제한 없음";
  })();

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span>돌려줄 값</span>
        {state.dataType === ScoreDataTypeEnum.CATEGORICAL &&
        allowMultipleMatches ? (
          <Select
            value={state.shouldAllowMultipleMatches ? "multiple" : "one"}
            disabled={readOnly}
            onValueChange={(value) =>
              onChange({
                ...state,
                shouldAllowMultipleMatches: value === "multiple",
              })
            }
          >
            <SelectTrigger
              className="w-auto min-w-24"
              aria-label="고를 분류 개수"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="one">하나의</SelectItem>
              <SelectItem value="multiple">여러</SelectItem>
            </SelectContent>
          </Select>
        ) : (
          <span>하나의</span>
        )}
        <Select
          value={state.dataType}
          disabled={readOnly || dataTypeOptions.length < 2}
          onValueChange={(value) =>
            handleDataTypeChange(value as ScoreOutputDataType)
          }
        >
          <SelectTrigger className="w-auto min-w-24" aria-label="점수 종류">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {dataTypeOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span>점수</span>

        {state.dataType === ScoreDataTypeEnum.NUMERIC && (
          <>
            {minimum || maximum ? <span>값 범위</span> : null}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className={cn(selectTriggerClassName, "w-auto")}
                  disabled={readOnly}
                >
                  {numericBoundsLabel}
                  <DropdownIndicator />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-72">
                <div className="flex flex-col gap-4">
                  <div>
                    <p className="text-sm font-bold">숫자 범위</p>
                    <p className="text-muted-foreground text-sm">
                      점수의 최솟값과 최댓값을 정하세요.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor={`${boundsId}-minimum`}>최솟값</Label>
                      <Input
                        id={`${boundsId}-minimum`}
                        type="number"
                        value={state.minValue}
                        onChange={(e) =>
                          onChange({
                            ...state,
                            minValue: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor={`${boundsId}-maximum`}>최댓값</Label>
                      <Input
                        id={`${boundsId}-maximum`}
                        type="number"
                        value={state.maxValue}
                        onChange={(e) =>
                          onChange({
                            ...state,
                            maxValue: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </>
        )}

        {state.dataType === ScoreDataTypeEnum.CATEGORICAL && (
          <>
            <span>고를 분류:</span>
            {state.choices.map((choice, index) => (
              <CategoryEditorPopover
                key={index}
                title="분류 고치기"
                idSuffix={String(index)}
                choice={choice}
                open={editingChoiceIndex === index}
                onOpenChange={(open) =>
                  setEditingChoiceIndex(open ? index : null)
                }
                onChange={(next) => updateChoice(index, next)}
                onDelete={() => {
                  onChange({
                    ...state,
                    choices: state.choices.filter((_, i) => i !== index),
                  });
                  setEditingChoiceIndex(null);
                }}
                onDone={() => setEditingChoiceIndex(null)}
              >
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(selectTriggerClassName, "w-auto")}
                    disabled={readOnly}
                  >
                    <span>{choice.label.trim() || `분류 ${index + 1}`}</span>
                    {categoryWarnings[index] ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span
                            className="text-dark-yellow inline-flex shrink-0"
                            aria-label={`주의: ${categoryWarnings[index]}`}
                          >
                            <TriangleAlert
                              size="base"
                              color="default"
                              aria-hidden="true"
                            />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          {categoryWarnings[index]}
                        </TooltipContent>
                      </Tooltip>
                    ) : null}
                    {!readOnly ? <DropdownIndicator /> : null}
                  </Button>
                </PopoverTrigger>
              </CategoryEditorPopover>
            ))}
            {!readOnly ? (
              <CategoryEditorPopover
                title="분류 추가"
                idSuffix="new"
                choice={newChoice}
                onChange={(next) =>
                  setNewChoice((current) => ({ ...current, ...next }))
                }
                onDelete={null}
                onDone={() => {
                  addChoice();
                  setAddCategoryOpen(false);
                }}
                open={addCategoryOpen}
                onOpenChange={handleAddCategoryOpenChange}
              >
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="분류 추가"
                    title="분류 추가"
                  >
                    <Plus size="base" color="default" />
                  </Button>
                </PopoverTrigger>
              </CategoryEditorPopover>
            ) : null}
          </>
        )}

        {state.dataType === ScoreDataTypeEnum.BOOLEAN && (
          <>
            <span>값:</span>
            <span className="bg-muted/50 text-foreground inline-flex h-8 items-center rounded-md border px-3 opacity-50">
              참
            </span>
            <span>또는</span>
            <span className="bg-muted/50 text-foreground inline-flex h-8 items-center rounded-md border px-3 opacity-50">
              거짓
            </span>
          </>
        )}
      </div>
    </div>
  );
}
