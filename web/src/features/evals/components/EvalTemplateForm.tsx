/* eslint-disable no-nested-ternary, @typescript-eslint/no-deprecated, @typescript-eslint/no-use-before-define -- Legacy UI usage retained during migration to design-system components. */
import { useState } from "react";
import Link from "next/link";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { Input } from "@/src/components/ui/input";
import { Button } from "@/src/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  hasArrayLevelFieldError,
} from "@/src/components/ui/form";
import { api, reportTrpcErrorWithoutToast } from "@/src/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createBooleanEvalOutputDefinition,
  createCategoricalEvalOutputDefinition,
  createNumericEvalOutputDefinition,
  MinimumCategoricalCategoryCount,
  type PersistedEvalOutputDefinition,
  PersistedEvalOutputDefinitionSchema,
  ScoreDataTypeEnum,
  extractVariables,
  getIsCharOrUnderscore,
  resolvePersistedEvalOutputDefinition,
  EvalTemplateType,
  EvalTemplateSourceCodeLanguage,
  type EvalTemplate,
  type ModelParams,
  ZodModelConfig,
} from "@langfuse/shared";
import router from "next/router";
import { ModelParameters } from "@/src/components/ModelParameters";
import { PromptVariableListPreview } from "@/src/features/prompts/components/PromptVariableListPreview";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { getFinalModelParams } from "@/src/utils/getFinalModelParams";
import { useModelParams } from "@/src/features/playground/page/hooks/useModelParams";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import {
  getDefaultOutputDefinitionFormValues,
  shouldReplaceDefaultOutputDefinitionField,
} from "@/src/features/evals/utils/template-form-defaults";
import { templateFormSchema } from "@/src/features/evals/utils/template-form-schema";
import { CodeMirrorEditor } from "@/src/components/editor/CodeMirrorEditor";
import { Card, CardContent } from "@/src/components/ui/card";
import { type RouterInput } from "@/src/utils/types";
import { useEvaluationModel } from "@/src/features/evals/hooks/useEvaluationModel";
import { Checkbox } from "@/src/components/design-system/Checkbox/Checkbox";
import { ManageDefaultEvalModel } from "@/src/features/evals/components/ManageDefaultEvalModel";
import { DialogFooter, DialogBody } from "@/src/components/ui/dialog";
import { AlertCircle, AlertTriangle, PlusIcon, Trash } from "@langfuse/icons";
import { useValidateCustomModel } from "@/src/features/evals/hooks/useValidateCustomModel";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { useIsCodeEvalEnabled } from "@/src/features/evals/hooks/useIsCodeEvalEnabled";
import { CodeEvalTemplateFormBody } from "@/src/features/evals/components/CodeEvalTemplateFormBody";
import {
  type CodeEvalSourceCodeLanguage,
  getCodeEvalSourceForEditor,
  getDefaultCodeEvalSource,
  formatAndStripCodeEvalSourceForSubmit,
} from "@/src/features/evals/utils/code-eval-template-validation";
import { useCodeEvalSourceValidation } from "@/src/features/evals/hooks/useCodeEvalSourceValidation";
import {
  EvalTemplateTypeSelector,
  type EvalTemplateTypeSelectorMode,
} from "@/src/features/evals/components/EvalTemplateTypeSelector";
import { Alert } from "@/src/components/design-system/Alert/Alert";
import { useEvalCapabilities } from "@/src/features/evals/hooks/useEvalCapabilities";

type PartialEvalTemplate = Partial<EvalTemplate> &
  Pick<EvalTemplate, "name" | "prompt" | "vars" | "outputDefinition">;

export const EvalTemplateForm = (props: {
  projectId: string;
  useDialog: boolean;
  existingEvalTemplate?: PartialEvalTemplate;
  preFilledFormValues?: EvalTemplateFormPreFill;
  templateTypeSelectorMode?: EvalTemplateTypeSelectorMode;
  onFormSuccess?: (template?: EvalTemplate) => void;
  onBeforeSubmit?: (
    template: RouterInput["evals"]["createTemplate"],
  ) => boolean;
  isEditing?: boolean;
  setIsEditing?: (isEditing: boolean) => void;
  preventRedirect?: boolean;
  cloneSourceId?: string | null;
}) => {
  return (
    <div className={props.useDialog ? "max-w-6xl" : "w-full"}>
      <InnerEvalTemplateForm
        key={props.existingEvalTemplate?.id ?? "new"}
        {...props}
        existingEvalTemplateId={props.existingEvalTemplate?.id}
        existingEvalTemplateName={props.existingEvalTemplate?.name}
        cloneSourceId={props.cloneSourceId}
        onBeforeSubmit={props.onBeforeSubmit}
        preFilledFormValues={
          // if a langfuse template is selected, use that, else use the existing template
          // no langfuse template is selected if there is already an existing template
          props.existingEvalTemplate
            ? {
                name: props.existingEvalTemplate.name,
                prompt: props.existingEvalTemplate.prompt ?? "",
                vars: props.existingEvalTemplate.vars,
                outputDefinition: props.existingEvalTemplate
                  .outputDefinition as PersistedEvalOutputDefinition,
                type: props.existingEvalTemplate.type,
                sourceCode: props.existingEvalTemplate.sourceCode,
                sourceCodeLanguage:
                  props.existingEvalTemplate.sourceCodeLanguage ?? undefined,
                selectedModel: props.existingEvalTemplate.provider
                  ? {
                      provider: props.existingEvalTemplate.provider as string,
                      model: props.existingEvalTemplate.model as string,
                      modelParams: props.existingEvalTemplate
                        .modelParams as ModelParams & {
                        maxTemperature: number;
                      },
                    }
                  : undefined,
              }
            : props.preFilledFormValues
        }
      />
    </div>
  );
};

const selectedModelSchema = z.object({
  provider: z.string().min(1, "제공자를 고르세요"),
  model: z.string().min(1, "모델을 고르세요"),
  modelParams: ZodModelConfig,
});

const toOutputDefinitionFormValues = (
  outputDefinition?: PersistedEvalOutputDefinition | null,
) => {
  if (!outputDefinition) {
    return getDefaultOutputDefinitionFormValues();
  }

  const resolvedOutputDefinition = resolvePersistedEvalOutputDefinition(
    PersistedEvalOutputDefinitionSchema.parse(outputDefinition),
  );

  return {
    scoreDataType: resolvedOutputDefinition.dataType,
    reasoningDescription: resolvedOutputDefinition.reasoningDescription,
    scoreDescription: resolvedOutputDefinition.scoreDescription,
    shouldAllowMultipleMatches:
      resolvedOutputDefinition.dataType === ScoreDataTypeEnum.CATEGORICAL
        ? resolvedOutputDefinition.shouldAllowMultipleMatches
        : false,
    categories:
      resolvedOutputDefinition.dataType === ScoreDataTypeEnum.CATEGORICAL
        ? resolvedOutputDefinition.categories.map((category) => ({
            value: category,
          }))
        : [],
  };
};

export type EvalTemplateFormPreFill = {
  name: string;
  type?: EvalTemplateType;
  prompt: string;
  vars: string[];
  outputDefinition?: PersistedEvalOutputDefinition | null;
  sourceCode?: string | null;
  sourceCodeLanguage?: CodeEvalSourceCodeLanguage | null;
  selectedModel?: {
    provider: string;
    model: string;
    modelParams: ModelParams & {
      maxTemperature: number;
    };
  };
  shouldUseDefaultModel?: boolean;
};

const InnerEvalTemplateForm = (props: {
  projectId: string;
  useDialog: boolean;
  // pre-filled values from langfuse-defined template or template from db
  preFilledFormValues?: EvalTemplateFormPreFill;
  templateTypeSelectorMode?: EvalTemplateTypeSelectorMode;
  // template to be updated
  existingEvalTemplateId?: string;
  existingEvalTemplateName?: string;
  onFormSuccess?: (template?: EvalTemplate) => void;
  onBeforeSubmit?: (template: any) => boolean;
  isEditing?: boolean;
  setIsEditing?: (isEditing: boolean) => void;
  preventRedirect?: boolean;
  cloneSourceId?: string | null;
}) => {
  const capture = usePostHogClientCapture();
  const [formError, setFormError] = useState<string | null>(null);
  const codeEvalCapabilities = useIsCodeEvalEnabled();
  const { enabled: isCodeEvalEnabled } = codeEvalCapabilities;
  const templateTypeSelectorMode = props.templateTypeSelectorMode ?? "all";

  // Determine if we should use default model or custom model
  // If existing template has no provider, it was using default model
  const shouldUseDefaultModel =
    props.preFilledFormValues?.shouldUseDefaultModel ??
    !props.preFilledFormValues?.selectedModel;

  const { data: defaultModel } = api.defaultLlmModel.fetchDefaultModel.useQuery(
    { projectId: props.projectId },
    { enabled: !!props.projectId },
  );

  // updates the model params based on the pre-filled data
  // either form update or from langfuse-generated template
  const {
    modelParams,
    setModelParams,
    updateModelParamValue,
    setModelParamEnabled,
    availableModels,
    providerModelCombinations,
    availableProviders,
  } = useModelParams();

  useEvaluationModel(
    props.projectId,
    setModelParams,
    props.preFilledFormValues?.selectedModel,
  );

  const { isCustomModelValid } = useValidateCustomModel(
    availableProviders,
    props.preFilledFormValues?.selectedModel,
  );

  const outputDefinitionFormValues = toOutputDefinitionFormValues(
    props.preFilledFormValues?.outputDefinition,
  );
  const defaultSourceCodeLanguage =
    props.preFilledFormValues?.sourceCodeLanguage ??
    EvalTemplateSourceCodeLanguage.TYPESCRIPT;

  // updates the form based on the pre-filled data
  // either form update or from langfuse-generated template
  const form = useForm({
    resolver: zodResolver(templateFormSchema),
    disabled: !props.isEditing,
    defaultValues: {
      name:
        props.existingEvalTemplateName ?? props.preFilledFormValues?.name ?? "",
      // The legacy editor only knows LLM and code templates.
      type:
        templateTypeSelectorMode === "code-only"
          ? EvalTemplateType.CODE
          : props.preFilledFormValues?.type === EvalTemplateType.CODE
            ? EvalTemplateType.CODE
            : EvalTemplateType.LLM_AS_JUDGE,
      prompt: props.preFilledFormValues?.prompt ?? undefined,
      variables: props.preFilledFormValues?.vars ?? [],
      sourceCode: props.preFilledFormValues?.sourceCode
        ? getCodeEvalSourceForEditor({
            sourceCode: props.preFilledFormValues.sourceCode,
            sourceCodeLanguage: defaultSourceCodeLanguage,
          })
        : getDefaultCodeEvalSource(defaultSourceCodeLanguage),
      sourceCodeLanguage: defaultSourceCodeLanguage,
      scoreDataType: outputDefinitionFormValues.scoreDataType,
      reasoningDescription: outputDefinitionFormValues.reasoningDescription,
      scoreDescription: outputDefinitionFormValues.scoreDescription,
      categories: outputDefinitionFormValues.categories,
      shouldAllowMultipleMatches:
        outputDefinitionFormValues.shouldAllowMultipleMatches,
      shouldUseDefaultModel,
    },
  });

  const {
    fields: categoryFields,
    append,
    remove,
    replace,
  } = useFieldArray({
    control: form.control,
    name: "categories",
  });

  const useDefaultModel = form.watch("shouldUseDefaultModel");
  const evalTemplateType = form.watch("type");
  const sourceCodeLanguage =
    form.watch("sourceCodeLanguage") ??
    EvalTemplateSourceCodeLanguage.TYPESCRIPT;
  const sourceCode = form.watch("sourceCode") ?? "";
  const showCodeTemplateForm =
    isCodeEvalEnabled && evalTemplateType === EvalTemplateType.CODE;
  const evalCapabilities = useEvalCapabilities(props.projectId, {
    isCodeEvalTemplate: showCodeTemplateForm,
  });
  const {
    isValid: isCodeEvalSourceValid,
    validationResult: codeValidationResult,
    validate: validateCodeEvalSource,
    reset: resetCodeEvalSourceValidation,
  } = useCodeEvalSourceValidation({
    enabled: showCodeTemplateForm,
    sourceCode,
    sourceCodeLanguage,
  });
  const scoreDataType = form.watch("scoreDataType");
  const isCategoricalOutput = scoreDataType === ScoreDataTypeEnum.CATEGORICAL;
  const isBooleanOutput = scoreDataType === ScoreDataTypeEnum.BOOLEAN;
  const shouldAllowMultipleMatches = form.watch("shouldAllowMultipleMatches");
  const hasCategoriesArrayError = hasArrayLevelFieldError(
    form.formState.errors.categories,
  );

  const applyDefaultOutputDefinitionCopy = (params: {
    scoreDataType:
      | typeof ScoreDataTypeEnum.NUMERIC
      | typeof ScoreDataTypeEnum.BOOLEAN
      | typeof ScoreDataTypeEnum.CATEGORICAL;
    shouldAllowMultipleMatches: boolean;
  }) => {
    const defaults = getDefaultOutputDefinitionFormValues(params);

    if (
      shouldReplaceDefaultOutputDefinitionField({
        currentValue: form.getValues("reasoningDescription"),
        field: "reasoningDescription",
      })
    ) {
      form.setValue("reasoningDescription", defaults.reasoningDescription);
    }

    if (
      shouldReplaceDefaultOutputDefinitionField({
        currentValue: form.getValues("scoreDescription"),
        field: "scoreDescription",
      })
    ) {
      form.setValue("scoreDescription", defaults.scoreDescription);
    }
  };

  const promptValue = form.watch("prompt");
  const extractedVariables = promptValue
    ? extractVariables(promptValue).filter(getIsCharOrUnderscore)
    : undefined;

  const utils = api.useUtils();
  const createEvalTemplateMutation = api.evals.createTemplate.useMutation({
    onSuccess: (data) => {
      utils.models.invalidate();
      if (data.updatedConfigCount > 0) {
        showSuccessToast({
          operation: "evaluator.update",
          title: "평가자를 고쳤습니다",
          description: "이 틀을 쓰는 평가자가 새 버전을 쓰도록 바꿨습니다.",
        });
      }
    },
    onError: (error) => setFormError(error.message),
  });

  const isNewTemplate = !props.existingEvalTemplateId && !props.cloneSourceId;
  const existingTemplatesQuery = api.evals.allTemplates.useQuery(
    { projectId: props.projectId },
    {
      enabled: isNewTemplate,
    },
  );
  // keep the latest version per name so the error message links to the current template
  const existingTemplateByName = new Map<
    string,
    { id: string; version: number }
  >();
  for (const template of existingTemplatesQuery.data?.templates ?? []) {
    if (template.projectId !== props.projectId) continue;
    const existing = existingTemplateByName.get(template.name);
    if (!existing || template.version > existing.version) {
      existingTemplateByName.set(template.name, {
        id: template.id,
        version: template.version,
      });
    }
  }
  const getExistingTemplateForName = (name: string) =>
    isNewTemplate ? existingTemplateByName.get(name.trim()) : undefined;

  const getCreateTemplateIntent = () => {
    if (props.existingEvalTemplateId) {
      return {
        intent: "new-version" as const,
        sourceTemplateId: props.existingEvalTemplateId,
      };
    }

    if (props.cloneSourceId) {
      return {
        intent: "clone" as const,
        cloneSourceId: props.cloneSourceId,
      };
    }

    return { intent: "new" as const };
  };

  async function submitEvalTemplate(
    evalTemplate: RouterInput["evals"]["createTemplate"],
  ) {
    // Check if we need to perform any pre-submission validation or confirmation
    if (props.onBeforeSubmit && !props.onBeforeSubmit(evalTemplate)) {
      return; // Stop submission - the parent will handle it
    }

    await createEvalTemplateMutation
      .mutateAsync(evalTemplate)
      .then((res) => {
        props.onFormSuccess?.(res.template);
        form.reset();
        props.setIsEditing?.(false);
        if (props.preventRedirect) {
          return;
        }
        router.push(
          `/project/${props.projectId}/evals/templates/${res.template.id}`,
        );
      })
      .catch((error) => {
        // The mutation's local onError owns the form UX; this owns
        // classification + Sentry capture.
        reportTrpcErrorWithoutToast(error, "evals");
        if ("message" in error && typeof error.message === "string") {
          setFormError(error.message as string);
          return;
        }
        setFormError(JSON.stringify(error));
      });
  }

  async function onSubmit(values: z.infer<typeof templateFormSchema>) {
    capture(
      props.isEditing
        ? "eval_templates:update_form_submit"
        : "eval_templates:new_form_submit",
    );

    if (getExistingTemplateForName(values.name)) {
      form.setError("name", {
        type: "validate",
        message:
          "같은 이름의 틀이 이미 있습니다. 그 틀을 고치거나, 지운 뒤 이 이름으로 새로 만드세요.",
      });
      return;
    }

    if (values.type === EvalTemplateType.CODE) {
      const submittedSourceCodeLanguage =
        values.sourceCodeLanguage ?? EvalTemplateSourceCodeLanguage.TYPESCRIPT;
      const isValidSource = await validateCodeEvalSource({
        sourceCode: values.sourceCode ?? "",
        sourceCodeLanguage: submittedSourceCodeLanguage,
      });

      if (!isValidSource) {
        return;
      }

      const formattedSourceCode = await formatAndStripCodeEvalSourceForSubmit({
        sourceCode: values.sourceCode ?? "",
        sourceCodeLanguage: submittedSourceCodeLanguage,
      });

      const evalTemplate = {
        type: EvalTemplateType.CODE,
        name: values.name,
        projectId: props.projectId,
        sourceCode: formattedSourceCode,
        sourceCodeLanguage: submittedSourceCodeLanguage,
        ...getCreateTemplateIntent(),
      } satisfies RouterInput["evals"]["createTemplate"];

      await submitEvalTemplate(evalTemplate);
      return;
    }

    const outputDefinition =
      values.scoreDataType === ScoreDataTypeEnum.CATEGORICAL
        ? createCategoricalEvalOutputDefinition({
            scoreDescription: values.scoreDescription ?? "",
            reasoningDescription: values.reasoningDescription ?? "",
            categories: values.categories.map((category) => category.value),
            shouldAllowMultipleMatches: values.shouldAllowMultipleMatches,
          })
        : values.scoreDataType === ScoreDataTypeEnum.BOOLEAN
          ? createBooleanEvalOutputDefinition({
              scoreDescription: values.scoreDescription ?? "",
              reasoningDescription: values.reasoningDescription ?? "",
            })
          : createNumericEvalOutputDefinition({
              scoreDescription: values.scoreDescription ?? "",
              reasoningDescription: values.reasoningDescription ?? "",
            });

    const evalTemplate = {
      type: EvalTemplateType.LLM_AS_JUDGE,
      name: values.name,
      projectId: props.projectId,
      prompt: values.prompt ?? "",
      // Only include model details if not using default model
      provider: values.shouldUseDefaultModel
        ? undefined
        : modelParams.provider.value,
      model: values.shouldUseDefaultModel ? undefined : modelParams.model.value,
      modelParams: values.shouldUseDefaultModel
        ? undefined
        : getFinalModelParams(modelParams),
      vars: extractedVariables ?? [],
      outputDefinition,
      ...getCreateTemplateIntent(),
    } satisfies RouterInput["evals"]["createTemplate"];

    // Only validate model if not using default
    if (!values.shouldUseDefaultModel) {
      const parsedModel = selectedModelSchema.safeParse({
        provider: evalTemplate.provider,
        model: evalTemplate.model,
        modelParams: evalTemplate.modelParams,
      });

      if (!parsedModel.success) {
        setFormError(
          `${parsedModel.error.issues[0].path}: ${parsedModel.error.issues[0].message}`,
        );
        return;
      }
    } else {
      if (!defaultModel) {
        setFormError(
          "기본 평가 모델이 없습니다. 기본 평가 모델을 정하거나 다른 모델을 고르세요",
        );
        return;
      }
    }

    await submitEvalTemplate(evalTemplate);
  }

  const formBody = (
    <>
      {!props.existingEvalTemplateId ? (
        <>
          <div className="col-span-1 row-span-1 lg:col-span-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => {
                const existingTemplate = getExistingTemplateForName(
                  field.value,
                );
                return (
                  <FormItem>
                    <FormLabel>이름</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="이름을 입력하세요" />
                    </FormControl>
                    {existingTemplate && (
                      <p className="text-destructive text-sm font-bold">
                        같은 이름의 틀이 이미 있습니다.{" "}
                        <Link
                          href={`/project/${props.projectId}/evals/templates/${existingTemplate.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                        >
                          그 틀을 고치거나
                        </Link>
                        , 지운 뒤 이 이름으로 새로 만드세요.
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
          </div>
          <div className="col-span-1 row-span-1 lg:col-span-0"></div>
        </>
      ) : undefined}

      {codeEvalCapabilities.enabled &&
        !props.existingEvalTemplateId &&
        templateTypeSelectorMode !== "hidden" && (
          <EvalTemplateTypeSelector
            form={form}
            codeEvalCapabilities={codeEvalCapabilities}
            mode={templateTypeSelectorMode}
            onChange={() => {
              resetCodeEvalSourceValidation();
              setFormError(null);
            }}
          />
        )}

      {showCodeTemplateForm ? (
        <div className="space-y-3">
          {props.isEditing &&
            !evalCapabilities.isLoading &&
            evalCapabilities.compatibilityCheckWasPerformed &&
            !evalCapabilities.isNewCompatible && (
              <div className="w-full max-w-4xl">
                <Alert variant="warning" icon={AlertTriangle}>
                  <Alert.Description>
                    <div className="flex flex-col gap-1">
                      <span className="text-foreground font-bold">
                        SDK 버전을 확인하세요
                      </span>
                      <span className="text-foreground text-sm">
                        코드 평가자는 JS SDK v4+ 또는 Python SDK v3+가
                        필요합니다. 지금 만들 수 있지만, 맞는 SDK로 데이터가
                        들어온 뒤부터 실행됩니다.{" "}
                        <a
                          href="https://langfuse.com/docs/observability/sdk/upgrade-path"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-dark-blue font-bold hover:opacity-80"
                        >
                          더 알아보기
                        </a>
                        .
                      </span>
                    </div>
                  </Alert.Description>
                </Alert>
              </div>
            )}
          <FormField
            control={form.control}
            name="sourceCode"
            render={({ field }) => (
              <CodeEvalTemplateFormBody
                sourceCode={field.value ?? ""}
                sourceCodeLanguage={sourceCodeLanguage}
                onSourceCodeChange={(value) => {
                  field.onChange(value);
                  setFormError(null);
                }}
                editable={Boolean(props.isEditing)}
                validationResult={codeValidationResult}
                ctxSample={null}
              />
            )}
          />
        </div>
      ) : (
        <>
          {/* Model Selection Section */}
          <Card>
            <CardContent>
              <p className="my-2 font-bold">모델</p>
              <FormField
                control={form.control}
                name="shouldUseDefaultModel"
                render={({ field }) => (
                  <FormItem className="mt-3 flex flex-row items-center space-y-0 space-x-3">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={!props.isEditing}
                      />
                    </FormControl>
                    <div className="space-y-0 leading-none">
                      <FormLabel>기본 평가 모델 쓰기</FormLabel>
                      <FormDescription className="text-xs">
                        <ManageDefaultEvalModel
                          projectId={props.projectId}
                          variant="color-coded"
                          setUpMessage={
                            <>
                              기본 모델이 없습니다. LLM-as-a-judge 평가로 점수를
                              매기려면 LLM 연결이 필요합니다. 모델을 따로 정하지
                              않은 틀은 모두 이 기본 모델을 씁니다.{" "}
                              <a
                                href="https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge#how-llm-as-a-judge-works"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline"
                              >
                                더 알아보기
                              </a>
                            </>
                          }
                          className="text-sm font-normal"
                        />
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
              {/* Only show model parameters if using custom model */}
              {!useDefaultModel &&
                (!props.isEditing && !isCustomModelValid ? (
                  <div className="text-destructive mt-2 flex items-center space-x-1 text-sm">
                    <AlertCircle size="base" />
                    <p>
                      이 평가자는 {modelParams.provider.value} 모델을 쓰도록
                      정해져 있지만 API 키가 없습니다. 키를 추가하거나 다른
                      제공자를 고르세요.
                    </p>
                  </div>
                ) : (
                  <ModelParameters
                    customHeader={
                      <p className="text-sm leading-none font-bold">
                        직접 정하는 모델 설정
                      </p>
                    }
                    {...{
                      modelParams,
                      availableModels,
                      providerModelCombinations,
                      availableProviders,
                      updateModelParamValue: updateModelParamValue,
                      setModelParamEnabled,
                      modelParamsDescription:
                        "도구 호출(function calling)을 지원하는 모델을 고르세요.",
                    }}
                    formDisabled={!props.isEditing}
                  />
                ))}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <p className="my-2 font-bold">Prompt</p>
                <FormField
                  control={form.control}
                  name="prompt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>평가 Prompt</FormLabel>
                      <FormDescription>
                        LLM-as-a-judge 평가 틀을 적습니다. {"{{input}}"} 같은
                        변수로 평가할 내용을 가리킬 수 있습니다.
                      </FormDescription>
                      <FormControl>
                        <CodeMirrorEditor
                          value={field.value ?? ""}
                          onChange={field.onChange}
                          editable={props.isEditing}
                          mode="prompt"
                          minHeight={200}
                          maxHeight="50dvh"
                        />
                      </FormControl>
                      <FormMessage />
                      {extractedVariables?.length ? (
                        <PromptVariableListPreview
                          variables={extractedVariables}
                        />
                      ) : null}
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="scoreDataType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>점수 종류</FormLabel>
                    <FormDescription>
                      평가자가 숫자 점수, 참 · 거짓, 정해진 분류 중 무엇을
                      돌려줄지 고르세요.
                    </FormDescription>
                    <Select
                      value={field.value}
                      disabled={!props.isEditing}
                      onValueChange={(value) => {
                        const nextScoreDataType = value as
                          | typeof ScoreDataTypeEnum.NUMERIC
                          | typeof ScoreDataTypeEnum.BOOLEAN
                          | typeof ScoreDataTypeEnum.CATEGORICAL;
                        const shouldEnableMultipleMatches =
                          nextScoreDataType === ScoreDataTypeEnum.CATEGORICAL
                            ? form.getValues("shouldAllowMultipleMatches")
                            : false;

                        field.onChange(nextScoreDataType);

                        if (
                          nextScoreDataType === ScoreDataTypeEnum.CATEGORICAL &&
                          (form.getValues("categories") ?? []).length === 0
                        ) {
                          replace(
                            Array.from(
                              { length: MinimumCategoricalCategoryCount },
                              () => ({ value: "" }),
                            ),
                          );
                        }

                        if (
                          nextScoreDataType !== ScoreDataTypeEnum.CATEGORICAL
                        ) {
                          form.setValue("shouldAllowMultipleMatches", false);
                        }

                        applyDefaultOutputDefinitionCopy({
                          scoreDataType: nextScoreDataType,
                          shouldAllowMultipleMatches:
                            shouldEnableMultipleMatches ?? false,
                        });
                      }}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="점수 종류를 고르세요" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={ScoreDataTypeEnum.NUMERIC}>
                          숫자
                        </SelectItem>
                        <SelectItem value={ScoreDataTypeEnum.BOOLEAN}>
                          참 · 거짓
                        </SelectItem>
                        <SelectItem value={ScoreDataTypeEnum.CATEGORICAL}>
                          분류
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {isCategoricalOutput ? (
                <FormField
                  control={form.control}
                  name="categories"
                  render={() => (
                    <FormItem>
                      <div>
                        <FormLabel>분류 목록</FormLabel>
                        <FormDescription>
                          모델이 돌려줄 수 있는 분류 값을 추가하세요. 모든
                          경우를 담아야 합니다. 어디에도 맞지 않는 경우(예:
                          &apos;해당 없음&apos;)가 필요하면 분류로 직접
                          추가하세요.
                        </FormDescription>
                      </div>
                      <div className="space-y-3">
                        {categoryFields.map((field, index) => (
                          <div
                            key={field.id}
                            className="grid gap-3 rounded-md border p-3 md:grid-cols-[minmax(0,1fr)_auto]"
                          >
                            <FormField
                              control={form.control}
                              name={`categories.${index}.value`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-muted-foreground text-xs">
                                    분류
                                  </FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <div className="flex items-end">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                disabled={!props.isEditing}
                                onClick={() => remove(index)}
                              >
                                <Trash size="base" color="muted" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className="text-muted-foreground"
                        disabled={!props.isEditing}
                        onClick={() => append({ value: "" })}
                      >
                        <PlusIcon
                          size="base"
                          color="default"
                          __rawClassName="mr-1.5"
                        />
                        분류 추가
                      </Button>
                      <FormField
                        control={form.control}
                        name="shouldAllowMultipleMatches"
                        render={({ field }) => (
                          <FormItem className="mt-3 flex flex-row items-center space-y-0 space-x-3">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={(checked) => {
                                  field.onChange(checked);
                                  applyDefaultOutputDefinitionCopy({
                                    scoreDataType:
                                      ScoreDataTypeEnum.CATEGORICAL,
                                    shouldAllowMultipleMatches:
                                      Boolean(checked),
                                  });
                                }}
                                disabled={!props.isEditing}
                              />
                            </FormControl>
                            <div className="space-y-0.5 leading-none">
                              <FormLabel>여러 개 고르기 허용</FormLabel>
                              <FormDescription>
                                모델이 분류를 여러 개 돌려줄 수 있습니다. 고른
                                분류마다 점수가 하나씩 생깁니다.
                              </FormDescription>
                            </div>
                          </FormItem>
                        )}
                      />
                      {hasCategoriesArrayError ? <FormMessage /> : null}
                    </FormItem>
                  )}
                />
              ) : null}
              <FormField
                control={form.control}
                name="reasoningDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>점수 이유 Prompt</FormLabel>
                    <FormDescription>
                      LLM이 평가 이유를 어떻게 설명할지 적습니다. 차례로
                      생각하도록, 점수보다 설명을 먼저 요청합니다.
                    </FormDescription>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="scoreDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {isCategoricalOutput
                        ? "분류 고르기 Prompt"
                        : isBooleanOutput
                          ? "참 · 거짓 판정 Prompt"
                          : "점수 출력 Prompt"}
                    </FormLabel>
                    <FormDescription>
                      {isCategoricalOutput
                        ? shouldAllowMultipleMatches
                          ? "LLM이 아래 목록에서 분류를 하나 이상 고르는 방법을 적습니다."
                          : "LLM이 아래 목록에서 분류를 하나만 고르는 방법을 적습니다."
                        : isBooleanOutput
                          ? "LLM이 평가 기준에 따라 참 또는 거짓을 돌려주는 방법을 적습니다."
                          : "LLM이 평가 점수를 돌려주는 방법을 말로 적습니다. 결과는 숫자여야 합니다."}
                    </FormDescription>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        </>
      )}
    </>
  );

  const formFooter = (
    <div className="flex w-full flex-col items-end gap-4">
      {props.isEditing && (
        <Button
          type="submit"
          loading={createEvalTemplateMutation.isPending}
          disabled={showCodeTemplateForm && !isCodeEvalSourceValid}
          className="w-full"
        >
          저장
        </Button>
      )}
      {formError ? (
        <p className="text-destructive text-sm">{formError}</p>
      ) : null}
    </div>
  );

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="mt-2 w-full space-y-4"
      >
        {props.useDialog ? <DialogBody>{formBody}</DialogBody> : formBody}

        {props.useDialog ? (
          <DialogFooter variant="action">{formFooter}</DialogFooter>
        ) : (
          formFooter
        )}
      </form>
    </Form>
  );
};
