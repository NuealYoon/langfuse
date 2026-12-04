/* eslint-disable no-nested-ternary, @repo/component-file-structure, @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
/* eslint @repo/no-style-props: "off" */
import cloneDeep from "lodash/cloneDeep";
import isEqual from "lodash/isEqual";
import { useImperativeHandle, useRef, useState, type Ref } from "react";
import { useForm } from "react-hook-form";

import { DialogController } from "@/src/components/design-system/DialogController/DialogController";
import { Button } from "@/src/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogBody,
} from "@/src/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { Input } from "@/src/components/ui/input";
import { buildFormValues } from "@/src/features/models/fns/buildFormValues";
import { matchPatternFor } from "@/src/features/models/fns/matchPatternFor";
import { toPricingTierInputs } from "@/src/features/models/fns/toPricingTierInputs";
import {
  type FormUpsertModel,
  FormUpsertModelSchema,
  type GetModelResult,
} from "@/src/features/models/validation";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { api } from "@/src/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/router";

import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { PricingSection } from "@/src/features/models/components/PricingSection/PricingSection";

type DialogChild = (control: { openDialog: () => void }) => React.ReactNode;
type ModelFormSource =
  | {
      action: "create";
      projectId: string;
      prefilledModelData?: {
        modelName?: string;
        prices?: Record<string, number>;
      };
    }
  | {
      action: "edit" | "clone";
      projectId: string;
      modelData: GetModelResult;
    };
type UpsertModelDialogProps = ModelFormSource & { children: DialogChild };

const DISCARD_CHANGES_MESSAGE =
  "저장하지 않은 모델 정의의 변경 내용을 버릴까요?";

export const UpsertModelFormDialogController = (({
  children,
  ...props
}: UpsertModelDialogProps) => {
  const guard = useRef<() => boolean>(() => true);

  return (
    <DialogController<true>
      onBeforeClose={() => guard.current()}
      renderDialog={({ closeDialog }) => (
        <UpsertModelFormDialogContent
          {...props}
          closeDialog={closeDialog}
          closeGuardRef={guard}
        />
      )}
    >
      {({ openDialog }) =>
        children({
          openDialog: () => {
            openDialog(true);
          },
        })
      }
    </DialogController>
  );
}) as React.FC<UpsertModelDialogProps>;

export function UpsertModelFormDialogContent({
  closeDialog,
  closeGuardRef,
  ...props
}: ModelFormSource & {
  closeDialog: () => void;
  closeGuardRef?: Ref<() => boolean>;
}) {
  const capture = usePostHogClientCapture();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const utils = api.useUtils();
  const form = useForm({
    resolver: zodResolver(FormUpsertModelSchema),
    defaultValues: buildFormValues(props),
  });
  useImperativeHandle(
    closeGuardRef,
    () => () =>
      !form.formState.isDirty || window.confirm(DISCARD_CHANGES_MESSAGE),
  );

  const upsertModelMutation = api.models.upsert.useMutation();

  const onSubmit = async (values: FormUpsertModel) => {
    capture("models:new_form_submit");
    setFormError(null);
    // Snapshot before the await: nothing typed while the save is in flight may
    // become part of the saved baseline, or the dirty guard would let it go.
    // getValues() copies only the top level, so the clone is load-bearing.
    const submitted = cloneDeep(form.getValues());

    try {
      const upsertedModel = await upsertModelMutation.mutateAsync({
        modelId: props.action === "edit" ? props.modelData.id : null,
        projectId: props.projectId,
        modelName:
          props.action === "edit"
            ? props.modelData.modelName
            : values.modelName,
        matchPattern: values.matchPattern,
        pricingTiers: toPricingTierInputs(values),
        tokenizerId: values.tokenizerId,
        tokenizerConfig:
          values.tokenizerConfig &&
          typeof JSON.parse(values.tokenizerConfig) === "object"
            ? (JSON.parse(values.tokenizerConfig) as Record<string, number>)
            : undefined,
      });

      utils.models.invalidate();
      showSuccessToast({
        operation: props.action === "edit" ? "model.update" : "model.create",
        title:
          props.action === "edit" ? "모델을 고쳤습니다" : "모델을 만들었습니다",
        description: `'${upsertedModel.modelName}' 모델을 ${props.action === "edit" ? "고쳤습니다" : "만들었습니다"}. 새 generation부터 이 가격을 씁니다.`,
      });

      // Editing is a checkpoint, not an exit: keep the dialog and its context.
      if (props.action === "edit") {
        const live = form.getValues();
        form.reset(submitted); // what we saved is the new clean baseline
        if (!isEqual(live, submitted)) {
          // Typed while the save was in flight: still the user's unsaved work.
          form.reset(live, { keepDefaultValues: true });
        }
        return;
      }

      form.reset(submitted);
      closeDialog();
      router.push(
        `/project/${props.projectId}/settings/models/${upsertedModel.id}`,
      );
    } catch (error) {
      setFormError(error instanceof Error ? error.message : String(error));
    }
  };

  return (
    <DialogContent size="lg">
      <DialogHeader>
        <DialogTitle>
          {props.action === "create"
            ? "모델 새로 만들기"
            : props.action === "clone"
              ? "모델 복제"
              : "모델 고치기"}
        </DialogTitle>
        {props.action === "edit" && (
          <DialogDescription>{props.modelData.modelName}</DialogDescription>
        )}
        {props.action === "create" && (
          <DialogDescription>
            generation의 비용을 알아보기 위한 모델 설정을 만듭니다.
          </DialogDescription>
        )}
      </DialogHeader>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <DialogBody className="space-y-6">
            <FormField
              control={form.control}
              name="modelName"
              disabled={props.action === "edit"}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>모델 이름</FormLabel>
                  <FormDescription>
                    모델의 이름입니다. API에서 이 이름으로 모델을 가리킵니다.
                    같은 이름과 맞춤 패턴을 쓰면 모델의 가격 변화를 기록할 수
                    있습니다.
                  </FormDescription>
                  <FormControl>
                    <Input
                      {...field}
                      onChange={(e) => {
                        const previousName = form.getValues("modelName");
                        const nextName = e.target.value;
                        field.onChange(e);

                        // Follow the name only while the pattern is still the
                        // one we generated — a hand-written or cloned pattern
                        // is the user's, and typing a name must not touch it.
                        const pattern = form.getValues("matchPattern");
                        if (
                          !pattern ||
                          pattern === matchPatternFor(previousName)
                        ) {
                          form.setValue(
                            "matchPattern",
                            nextName ? matchPatternFor(nextName) : "",
                          );
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="matchPattern"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>맞춤 패턴</FormLabel>
                  <FormDescription>
                    들어온 generation의 model 값을 이 모델 정의에 맞추는
                    정규식(Postgres 문법)입니다. 대소문자 구분 없이 모델 이름과
                    똑같은 것만 맞추려면 이렇게 쓰세요: (?i)^(modelname)$
                  </FormDescription>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <PricingSection form={form} />
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeDialog}>
              취소
            </Button>

            <Button type="submit" loading={upsertModelMutation.isPending}>
              {props.action === "edit" ? "저장" : "만들기"}
            </Button>
          </DialogFooter>
        </form>
        {formError ? (
          <p className="text-destructive my-2 text-center text-sm font-bold">
            <span className="font-bold">오류:</span> {formError}
          </p>
        ) : null}
      </Form>
    </DialogContent>
  );
}
