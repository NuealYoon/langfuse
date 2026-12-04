import { useId, useState } from "react";
import { ChevronDown } from "@langfuse/icons";

import { Button } from "@/src/components/ui/button";
import { Label } from "@/src/components/ui/label";
import { Textarea } from "@/src/components/ui/textarea";
import { cn } from "@/src/utils/tailwind";

export type NoulCriteriaDraft = { true: string; false: string };

/**
 * Optional refinement of a yes/no question. Collapsed by default: most
 * questions are clear without it, and the model returns P(true) either way.
 */
export function NoulCriteriaEditor({
  criteria,
  onChange,
}: {
  criteria: NoulCriteriaDraft;
  onChange: (criteria: NoulCriteriaDraft) => void;
}) {
  const id = useId();
  const hasContent = Boolean(criteria.true.trim() || criteria.false.trim());
  const [open, setOpen] = useState(hasContent);

  return (
    <div className="@container flex flex-col gap-2">
      <Button
        type="button"
        variant="link"
        size="sm"
        className="w-fit pl-0"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        「예」와 「아니요」의 뜻 자세히 적기
        <span className="text-muted-foreground ml-1 font-normal">(선택)</span>
        <ChevronDown
          size="base"
          color="tertiary"
          __rawClassName={cn(
            "ml-1 translate-y-px transition-transform",
            open ? "rotate-180" : "rotate-0",
          )}
        />
      </Button>
      {open ? (
        <div className="grid gap-3 @md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-true`}>「예」의 뜻</Label>
            <Textarea
              id={`${id}-true`}
              value={criteria.true}
              onChange={(event) =>
                onChange({ ...criteria, true: event.target.value })
              }
              placeholder="예: 사용자가 환불이나 결제 취소를 분명히 요청합니다."
              rows={3}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-false`}>「아니요」의 뜻</Label>
            <Textarea
              id={`${id}-false`}
              value={criteria.false}
              onChange={(event) =>
                onChange({ ...criteria, false: event.target.value })
              }
              placeholder="예: 불만이나 질문이지만 환불을 요청하지는 않습니다."
              rows={3}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
