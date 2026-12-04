/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import type { ComponentProps } from "react";
import { Loader2, Sparkles } from "@langfuse/icons";

import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import textShimmerStyles from "@/src/components/ui/text-shimmer.module.css";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/src/components/ui/tooltip";
import { cn } from "@/src/utils/tailwind";

type AIAssistedInputProps = Pick<
  ComponentProps<typeof Input>,
  "disabled" | "id" | "maxLength" | "onChange" | "placeholder" | "value"
> & {
  fieldName?: string;
  aiAssistance:
    | { state: "unavailable" }
    | { state: "idle"; onGenerate: () => void }
    | { state: "generating" };
};

export function AIAssistedInput({
  aiAssistance,
  disabled,
  fieldName = "name",
  placeholder,
  value,
  ...inputProps
}: AIAssistedInputProps) {
  const isAvailable = aiAssistance.state !== "unavailable";
  const isGenerating = aiAssistance.state === "generating";
  const generateLabel = value
    ? `AI로 다시 만들기: ${fieldName}`
    : `AI로 만들기: ${fieldName}`;

  return (
    <div className="relative">
      <Input
        {...inputProps}
        value={value}
        placeholder={isGenerating ? "" : placeholder}
        disabled={disabled || isGenerating}
        aria-busy={isGenerating}
        className={cn(
          isAvailable && "pr-9",
          isGenerating && "border-primary/60 animate-pulse text-transparent",
        )}
      />
      {isGenerating ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-9 left-0 flex items-center overflow-hidden px-2 text-sm whitespace-nowrap"
        >
          <span className={textShimmerStyles.textShimmer}>
            만드는 중: {fieldName}…
          </span>
        </span>
      ) : null}
      {isAvailable ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="text-muted-foreground hover:text-foreground absolute top-1 right-1"
              aria-label={isGenerating ? "이름을 만드는 중" : generateLabel}
              disabled={isGenerating || disabled}
              onClick={
                aiAssistance.state === "idle"
                  ? aiAssistance.onGenerate
                  : undefined
              }
            >
              {isGenerating ? (
                <Loader2
                  size="sm"
                  color="default"
                  __rawClassName="animate-spin"
                />
              ) : (
                <Sparkles size="sm" color="default" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {isGenerating ? `만드는 중: ${fieldName}…` : generateLabel}
          </TooltipContent>
        </Tooltip>
      ) : null}
    </div>
  );
}
