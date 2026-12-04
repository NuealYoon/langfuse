/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { ActionButton } from "@/src/components/ActionButton";
import { Spinner } from "@/src/components/design-system/Spinner/Spinner";
import { SelectInput } from "@/src/components/design-system/SelectInput/SelectInput";
import { Button } from "@/src/components/ui/button";
import {
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/src/components/ui/form";
import { useState } from "react";
import { useForm } from "react-hook-form";

type AnnotationQueueSelectOption = {
  id: string;
  name: string;
};

type SelectFormValues = {
  targetId: string;
};

type AddTracesToAnnotationQueueSelectDialogContentProps = {
  description: string;
  initialTargetId: string;
  queueOptionsState:
    | { status: "loading" }
    | { status: "ready"; options: AnnotationQueueSelectOption[] };
  onSubmit: (targetId: string) => Promise<void>;
  onCreateNewQueue: () => void;
  createQueueState:
    | { status: "enabled" }
    | { status: "disabled"; reason: string };
  hasAccess: boolean;
  batchActionState:
    | { status: "checking" }
    | { status: "inProgress" }
    | { status: "ready" };
};

export function AddTracesToAnnotationQueueSelectDialogContent({
  description,
  initialTargetId,
  queueOptionsState,
  onSubmit,
  onCreateNewQueue,
  createQueueState,
  hasAccess,
  batchActionState,
}: AddTracesToAnnotationQueueSelectDialogContentProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<SelectFormValues>({
    defaultValues: { targetId: initialTargetId },
  });
  const isQueueOptionsLoading = queueOptionsState.status === "loading";
  const queueOptions =
    queueOptionsState.status === "ready" ? queueOptionsState.options : [];

  const handleSubmit = async ({ targetId }: SelectFormValues) => {
    if (!targetId) return;

    setIsSubmitting(true);
    try {
      await onSubmit(targetId);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <DialogHeader variant="action">
        <DialogTitle>사람 평가 목록에 추가</DialogTitle>
      </DialogHeader>
      <Form {...form}>
        <form className="space-y-6" onSubmit={form.handleSubmit(handleSubmit)}>
          <DialogBody>
            <div className="flex items-center justify-between gap-4">
              <DialogDescription>{description}</DialogDescription>
              <Button
                type="button"
                variant="link"
                className="h-auto shrink-0 p-0 text-sm"
                disabled={createQueueState.status === "disabled"}
                title={
                  createQueueState.status === "disabled"
                    ? createQueueState.reason
                    : undefined
                }
                onClick={onCreateNewQueue}
              >
                새 목록 만들기
              </Button>
            </div>
            <FormField
              control={form.control}
              name="targetId"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <SelectInput
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={isQueueOptionsLoading}
                      placeholder={
                        isQueueOptionsLoading ? "불러오는 중..." : "고르기..."
                      }
                      options={queueOptions.map((option) => ({
                        value: option.id,
                        label: option.name,
                      }))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </DialogBody>
          <DialogFooter variant="action">
            {batchActionState.status === "inProgress" ? (
              <div className="flex items-center gap-1">
                <Spinner size="xxs" />
                <p className="text-muted-foreground text-sm">
                  묶음 작업을 하는 중입니다. 잠시 기다려 주세요.
                </p>
              </div>
            ) : null}
            <ActionButton
              type="submit"
              hasAccess={hasAccess}
              loading={batchActionState.status === "checking" || isSubmitting}
              disabled={
                isSubmitting ||
                batchActionState.status !== "ready" ||
                !form.watch("targetId")
              }
            >
              확인
            </ActionButton>
          </DialogFooter>
        </form>
      </Form>
    </>
  );
}
