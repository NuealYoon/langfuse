import { type ReactNode, useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  CreateQueueWithAssignmentsData,
  type CreateQueueWithAssignments,
} from "@langfuse/shared";

import { Accordion } from "@/src/components/design-system/Accordion/Accordion";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { Form } from "@/src/components/design-system/Form/Form";
import { Input } from "@/src/components/design-system/Input/Input";
import { Textarea } from "@/src/components/ui/textarea";
import { UserAssignmentSection } from "@/src/features/annotation-queues/components/UserAssignmentSection";

type AnnotationQueueFormDialogContentProps = {
  mode: "create" | "edit";
  initialValues: CreateQueueWithAssignments;
  children: (control: {
    value: string[];
    onChange: (ids: string[]) => void;
  }) => ReactNode;
  projectId: string;
  queueId?: string;
  queueNames: string[];
  hasQueueAssignmentsReadAccess: boolean;
  isSubmitting: boolean;
  onSubmit: (data: CreateQueueWithAssignments) => void;
  submitLabel: string;
};

const queueFormSchema = CreateQueueWithAssignmentsData.extend({
  scoreConfigIds: z
    .array(z.string())
    .min(1, "점수 설정을 하나 이상 추가하거나 만드세요."),
});

export function AnnotationQueueFormDialogContent({
  mode,
  initialValues,
  children,
  projectId,
  queueId,
  queueNames,
  hasQueueAssignmentsReadAccess,
  isSubmitting,
  onSubmit,
  submitLabel,
}: AnnotationQueueFormDialogContentProps) {
  const formId = useId();
  const form = useForm<CreateQueueWithAssignments>({
    resolver: zodResolver(
      (mode === "create"
        ? queueFormSchema
        : CreateQueueWithAssignmentsData.extend({
            scoreConfigIds: z.array(z.string()),
          })
      ).superRefine((values, context) => {
        if (
          queueNames.includes(values.name) &&
          !(mode === "edit" && values.name === initialValues.name)
        ) {
          context.addIssue({
            code: "custom",
            path: ["name"],
            message: "같은 이름의 목록이 이미 있습니다.",
          });
        }
      }),
    ),
    defaultValues: initialValues,
    mode: "onChange",
  });
  const handleScoreConfigValueChange = (values: string[]) => {
    form.setValue("scoreConfigIds", values, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };
  return (
    <Dialog
      stopPropagationOnEnterSpace={false}
      title={mode === "edit" ? "목록 설정" : "새 사람 평가 목록"}
      actions={[
        {
          label: submitLabel,
          type: "submit",
          form: formId,
          disabled: !!form.formState.errors.name,
          loading: isSubmitting,
        },
      ]}
    >
      <Dialog.Body>
        <Form id={formId} actions={[]} onSubmit={form.handleSubmit(onSubmit)}>
          <Form.Field control={form.control} name="name" label="이름">
            {(field) => (
              <Input
                id={field.id}
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={(event) => {
                  field.onChange(event.target.value.trimEnd());
                  field.onBlur();
                }}
                ref={field.ref}
                type="text"
                aria-describedby={field.inputDescribedById}
                aria-invalid={!!field.error}
                error={!!field.error}
              />
            )}
          </Form.Field>
          <Form.Field
            control={form.control}
            name="description"
            label="설명 (적지 않아도 됨)"
          >
            {(field) => (
              <Textarea
                id={field.id}
                name={field.name}
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                placeholder="설명 추가..."
                aria-describedby={field.inputDescribedById}
                aria-invalid={!!field.error}
              />
            )}
          </Form.Field>
          {mode === "create" && (
            <Form.Field
              control={form.control}
              name="scoreConfigIds"
              label="점수 설정"
              description="사람 평가하는 사람이 채울 칸을 고르세요."
            >
              {(field) => (
                <div>
                  {children({
                    value: field.value,
                    onChange: handleScoreConfigValueChange,
                  })}
                </div>
              )}
            </Form.Field>
          )}
          {hasQueueAssignmentsReadAccess ? (
            <Form.Field
              control={form.control}
              name="newAssignmentUserIds"
              label="고급 설정"
            >
              {(field) => (
                <Accordion type="single" collapsible>
                  <Accordion.Item value="assignments">
                    <Accordion.Trigger size="sm">
                      담당자 정하기
                    </Accordion.Trigger>
                    <Accordion.Content>
                      <div className="py-3">
                        <UserAssignmentSection
                          projectId={projectId}
                          queueId={queueId}
                          selectedUserIds={field.value}
                          onChange={field.onChange}
                        />
                      </div>
                    </Accordion.Content>
                  </Accordion.Item>
                </Accordion>
              )}
            </Form.Field>
          ) : null}
        </Form>
      </Dialog.Body>
    </Dialog>
  );
}
