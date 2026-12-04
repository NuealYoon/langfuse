import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import {
  type availableDatasetEvalVariables,
  type availableTraceEvalVariables,
  type EvalTemplate,
  eventTargetEvalVariableColumns,
  experimentTargetEvalVariableColumns,
  EvalTargetObject,
} from "@langfuse/shared";
import { Card } from "@/src/components/ui/card";
import { JSONView } from "@/src/components/ui/CodeJsonViewer";
import DocPopup, { DocPopupTrigger } from "@/src/components/layouts/doc-popup";
import { cn } from "@/src/utils/tailwind";
import {
  type EvalFormType,
  fieldHasJsonSelectorOption,
  getJsonPathCompatibilityWarning,
} from "@/src/features/evals/utils/evaluator-form-utils";
import { VariableMappingDescription } from "@/src/features/evals/components/VariableMappingDescription";
import {
  EvaluationPromptPreview,
  getVariableColor,
} from "@/src/features/evals/components/EvaluationPromptPreview";
import { Skeleton } from "@/src/components/ui/skeleton";
import {
  isEventTarget,
  isExperimentTarget,
  isLegacyEvalTarget,
  isTraceOrDatasetObject,
  shouldShowLegacyTracePreview,
} from "@/src/features/evals/utils/typeHelpers";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormMessage,
  hasArrayLevelFieldError,
} from "@/src/components/ui/form";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Input } from "@/src/components/ui/input";
import { Switch } from "@/src/components/design-system/Switch/Switch";
import { DetailPageNav } from "@/src/features/navigate-detail-pages/DetailPageNav";
import { useEvalConfigMappingData } from "@/src/features/evals/hooks/useEvalConfigMappingData";
import { useEffect, useState } from "react";
import { Alert } from "@/src/components/design-system/Alert/Alert";
import { AlertCircle, ExternalLink } from "@langfuse/icons";
import { useVariableMappingSync } from "@/src/features/evals/hooks/useVariableMappingSync";
import { Button } from "@/src/components/ui/button";
import Link from "next/link";
import { useRouter } from "next/router";
import { useReadPath } from "@/src/features/events/hooks/useReadPath";
import {
  type EvalPreviewPointer,
  buildEvalPreviewNavigationPath,
  getEvalPreviewDetailPageListKey,
  getEvalPreviewPointerFromDetailPageEntry,
} from "@/src/features/evals/hooks/useEvalPreviewNavigation";

export const VariableMappingCard = ({
  projectId,
  availableVariables,
  evalTemplate,
  form,
  oldConfigId,
  disabled = false,
  shouldWrapVariables = false,
  hideAdvancedSettings = false,
  isNewCompatible = true,
  compatibilityCheckWasPerformed = false,
  showPreviewTargetBadge = true,
}: {
  projectId: string;
  availableVariables:
    | typeof availableTraceEvalVariables
    | typeof availableDatasetEvalVariables;
  evalTemplate: EvalTemplate;
  form: UseFormReturn<EvalFormType>;
  oldConfigId?: string;
  disabled?: boolean;
  shouldWrapVariables?: boolean;
  hideAdvancedSettings?: boolean;
  isNewCompatible?: boolean;
  compatibilityCheckWasPerformed?: boolean;
  showPreviewTargetBadge?: boolean;
}) => {
  const [showPreview, setShowPreview] = useState(false);
  const [selectedPreviewPointer, setSelectedPreviewPointer] =
    useState<EvalPreviewPointer>();
  const router = useRouter();
  const { isV4 } = useReadPath();
  const peekId =
    typeof router.query.peek === "string" ? router.query.peek : undefined;
  const isPeekView = Boolean(peekId);
  const target = form.watch("target");
  // The trace preview reads the legacy traces table, which is not the v4
  // user's experience — never offer it there.
  const shouldShowPreviewForTarget =
    shouldShowLegacyTracePreview(target, isV4) ||
    isEventTarget(target) ||
    (isExperimentTarget(target) && isV4);

  const { fields } = useFieldArray({
    control: form.control,
    name: "mapping",
  });
  const hasMappingArrayError = hasArrayLevelFieldError(
    form.formState.errors.mapping,
  );

  const syncStatus = useVariableMappingSync({
    templateVars: evalTemplate?.vars,
    currentMapping: fields,
  });

  const { namesByObject, isLoading, previewData } = useEvalConfigMappingData(
    projectId,
    form,
    disabled,
    isPeekView ? selectedPreviewPointer : undefined,
  );

  const nonOtelCompatible = compatibilityCheckWasPerformed && !isNewCompatible;
  const shouldDisablePreviewForNonOtel =
    nonOtelCompatible && (isEventTarget(target) || isExperimentTarget(target));

  useEffect(() => {
    if (
      shouldShowPreviewForTarget &&
      !disabled &&
      !shouldDisablePreviewForNonOtel
    ) {
      setShowPreview(true);
    } else {
      setShowPreview(false);
    }

    if (isPeekView) {
      setSelectedPreviewPointer(undefined);
    }
  }, [
    target,
    disabled,
    isPeekView,
    shouldShowPreviewForTarget,
    shouldDisablePreviewForNonOtel,
  ]);

  useEffect(() => {
    if (isPeekView) {
      setSelectedPreviewPointer(undefined);
    }
  }, [isPeekView, peekId]);

  const shouldShowPreviewControls =
    shouldShowPreviewForTarget && !disabled && !shouldDisablePreviewForNonOtel;
  const previewNavigationListKey = getEvalPreviewDetailPageListKey(
    target,
    isV4,
  );
  const evalPreviewBasePath = hideAdvancedSettings
    ? `/project/${projectId}/evals/remap?evaluator=${oldConfigId}`
    : `/project/${projectId}/evals/legacy/new?evaluator=${evalTemplate.id}`;

  const mappingControlButtons = (
    <div className="flex items-center gap-2">
      {shouldShowPreviewControls && (
        <>
          <span className="text-muted-foreground text-xs">미리 보기</span>
          <Switch
            checked={showPreview}
            onCheckedChange={setShowPreview}
            disabled={disabled}
          />
          {showPreview &&
            (previewData && previewNavigationListKey ? (
              <DetailPageNav
                currentId={
                  previewData.type === EvalTargetObject.EVENT
                    ? previewData.observationId
                    : previewData.traceId
                }
                listKey={previewNavigationListKey}
                onNavigate={
                  isPeekView
                    ? (entry) => {
                        setSelectedPreviewPointer(
                          getEvalPreviewPointerFromDetailPageEntry(
                            entry,
                            target,
                          ),
                        );
                      }
                    : undefined
                }
                path={(entry) =>
                  buildEvalPreviewNavigationPath({
                    basePath: evalPreviewBasePath,
                    entry,
                    target,
                  })
                }
              />
            ) : (
              <div className="flex flex-row gap-1">
                <Skeleton className="h-8 w-[54px]" />
                <Skeleton className="h-8 w-[54px]" />
              </div>
            ))}
        </>
      )}
    </div>
  );

  return (
    <Card className="max-w-full min-w-0 p-4">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-lg font-bold">변수 연결</span>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {evalTemplate.projectId ? (
            <Button asChild variant="outline" size="sm">
              <Link
                href={`/project/${projectId}/evals/templates/${evalTemplate.id}?mode=edit`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Prompt 고치기
                <ExternalLink
                  size="base"
                  color="default"
                  __rawClassName="ml-1"
                />
              </Link>
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              disabled
              title="직접 관리하는 틀만 고칠 수 있습니다"
            >
              Prompt 고치기
              <ExternalLink size="base" color="default" __rawClassName="ml-1" />
            </Button>
          )}
        </div>
      </div>
      {shouldShowLegacyTracePreview(form.watch("target"), isV4) &&
        !disabled && (
          <FormDescription>
            필터에 맞는 첫 Trace의 데이터를 변수에 넣은 평가 Prompt 미리
            보기입니다.
          </FormDescription>
        )}
      <div className="flex max-w-full flex-col gap-4">
        <FormField
          control={form.control}
          name="mapping"
          render={() => (
            <>
              <div
                className={cn(
                  "my-2 flex max-w-full flex-col gap-2",
                  !shouldWrapVariables && "lg:flex-row",
                )}
              >
                {/* Derive eligibility at render time: showPreview is state set
                    by an effect and must never override target eligibility
                    (e.g. trace targets on v4 have no preview data source). */}
                {showPreview && shouldShowPreviewControls && previewData && (
                  <EvaluationPromptPreview
                    projectId={projectId}
                    previewData={previewData}
                    evalTemplate={evalTemplate}
                    variableMapping={form.watch("mapping")}
                    isLoading={isLoading}
                    className={cn(
                      "bg-muted/50 min-h-48",
                      !shouldWrapVariables && "lg:w-2/3",
                    )}
                    controlButtons={mappingControlButtons}
                    showTargetBadge={showPreviewTargetBadge}
                  />
                )}
                {showPreview && shouldShowPreviewControls && !previewData && (
                  <div className="bg-muted/50 flex max-h-full min-h-48 w-full flex-col gap-1 lg:w-2/3">
                    <div className="flex flex-row items-center justify-between py-0 text-sm font-bold capitalize">
                      <div className="flex flex-row items-center gap-2">
                        평가 Prompt 미리 보기
                        <Skeleton className="h-[25px] w-[63px]" />
                      </div>
                      <div className="flex justify-end">
                        {mappingControlButtons}
                      </div>
                    </div>
                    <div className="flex h-full w-full flex-1 items-center justify-center rounded border">
                      <p className="text-muted-foreground text-center text-sm">
                        Trace 데이터가 없습니다. 필터를 바꾸거나 미리 보기를
                        끄세요.
                      </p>
                    </div>
                  </div>
                )}
                {!(showPreview && shouldShowPreviewControls) && (
                  <JSONView
                    title="평가 Prompt"
                    json={evalTemplate.prompt ?? null}
                    className={cn(
                      "bg-muted/50 min-h-48",
                      !shouldWrapVariables && "lg:w-2/3",
                    )}
                    codeClassName="flex-1"
                    collapseStringsAfterLength={null}
                    controlButtons={mappingControlButtons}
                  />
                )}
                <div
                  className={cn(
                    "flex flex-col gap-2",
                    !shouldWrapVariables && "lg:w-1/3",
                  )}
                >
                  {disabled && !syncStatus.inSync && (
                    <Alert variant="destructive" icon={AlertCircle}>
                      <Alert.Title>변수 연결이 틀과 맞지 않습니다</Alert.Title>
                      <Alert.Description>
                        틀에 새 변수 {syncStatus.added.length}개가 생기고{" "}
                        {syncStatus.removed.length}개가 빠졌습니다. 고치기
                        모드를 켜서 연결을 고치세요.
                      </Alert.Description>
                    </Alert>
                  )}
                  {isLegacyEvalTarget(form.watch("target")) // Complex variable mapping for trace/dataset targets (legacy)
                    ? fields.map((mappingField, index) => (
                        <Card className="flex flex-col gap-2 p-4" key={index}>
                          <div
                            className={cn(
                              "text-sm font-bold",
                              getVariableColor(index),
                            )}
                          >
                            {"{{"}
                            {mappingField.templateVariable}
                            {"}}"}
                            <DocPopup
                              description="연결한 데이터로 바뀔 틀 속 변수입니다."
                              href="https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge"
                            >
                              {({ getTriggerProps }) => (
                                <DocPopupTrigger
                                  triggerProps={getTriggerProps()}
                                />
                              )}
                            </DocPopup>
                          </div>
                          <FormField
                            control={form.control}
                            key={`${mappingField.id}-langfuseObject`}
                            name={`mapping.${index}.langfuseObject`}
                            render={({ field }) => (
                              <div className="flex min-w-0 items-start gap-2">
                                <VariableMappingDescription
                                  title="대상"
                                  description="데이터를 가져올 Langfuse 대상입니다."
                                  href="https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge"
                                />
                                <FormItem className="min-w-0 flex-1">
                                  <FormControl>
                                    <Select
                                      disabled={disabled}
                                      defaultValue={field.value}
                                      onValueChange={(value) => {
                                        field.onChange(value);
                                        form.setValue(
                                          `mapping.${index}.objectName`,
                                          undefined,
                                        );
                                      }}
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {availableVariables.map(
                                          (evalObject) => (
                                            <SelectItem
                                              value={evalObject.id}
                                              key={evalObject.id}
                                            >
                                              {evalObject.display}
                                            </SelectItem>
                                          ),
                                        )}
                                      </SelectContent>
                                    </Select>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              </div>
                            )}
                          />

                          {!isTraceOrDatasetObject(
                            form.watch(`mapping.${index}.langfuseObject`) ?? "",
                          ) ? (
                            <FormField
                              control={form.control}
                              key={`${mappingField.id}-objectName`}
                              name={`mapping.${index}.objectName`}
                              render={({ field }) => {
                                const type = String(
                                  form.watch(`mapping.${index}.langfuseObject`),
                                ).toUpperCase();
                                const nameOptions = Array.from(
                                  namesByObject.get(type) ?? [],
                                );
                                const isCustomOption =
                                  field.value === "custom" ||
                                  (field.value &&
                                    !nameOptions.includes(field.value));
                                return (
                                  <div className="flex min-w-0 items-start gap-2">
                                    <VariableMappingDescription
                                      title="대상 이름"
                                      description="데이터를 가져올 Langfuse 대상의 이름입니다."
                                      href="https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge"
                                    />
                                    <FormItem className="min-w-0 flex-1">
                                      <FormControl>
                                        {isCustomOption ? (
                                          <div className="flex flex-col gap-2">
                                            <Select
                                              onValueChange={(value) => {
                                                if (value !== "custom") {
                                                  field.onChange(value);
                                                }
                                              }}
                                              value="custom"
                                              disabled={disabled}
                                            >
                                              <SelectTrigger>
                                                <SelectValue>
                                                  이름 입력…
                                                </SelectValue>
                                              </SelectTrigger>
                                              <SelectContent>
                                                {nameOptions?.map((name) => (
                                                  <SelectItem
                                                    key={name}
                                                    value={name}
                                                  >
                                                    {name}
                                                  </SelectItem>
                                                ))}
                                                <SelectItem
                                                  key="custom"
                                                  value="custom"
                                                >
                                                  이름 입력…
                                                </SelectItem>
                                              </SelectContent>
                                            </Select>
                                            <Input
                                              value={
                                                field.value === "custom"
                                                  ? ""
                                                  : field.value || ""
                                              }
                                              onChange={(e) =>
                                                field.onChange(e.target.value)
                                              }
                                              placeholder="Langfuse 대상 이름 입력"
                                              disabled={disabled}
                                            />
                                          </div>
                                        ) : (
                                          <Select
                                            {...field}
                                            value={field.value ?? ""}
                                            onValueChange={field.onChange}
                                            disabled={disabled}
                                          >
                                            <SelectTrigger>
                                              <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                              {nameOptions?.map((name) => (
                                                <SelectItem
                                                  key={name}
                                                  value={name}
                                                >
                                                  {name}
                                                </SelectItem>
                                              ))}
                                              <SelectItem
                                                key="custom"
                                                value="custom"
                                              >
                                                이름 입력…
                                              </SelectItem>
                                            </SelectContent>
                                          </Select>
                                        )}
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  </div>
                                );
                              }}
                            />
                          ) : undefined}

                          <FormField
                            control={form.control}
                            key={`${mappingField.id}-selectedColumnId`}
                            name={`mapping.${index}.selectedColumnId`}
                            render={({ field }) => (
                              <div className="flex min-w-0 items-start gap-2">
                                <VariableMappingDescription
                                  title="대상의 항목"
                                  description="틀에 넣을 Langfuse 대상의 항목입니다."
                                  href="https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge"
                                />
                                <FormItem className="min-w-0 flex-1">
                                  <FormControl>
                                    <Select
                                      disabled={disabled}
                                      defaultValue={field.value ?? undefined}
                                      onValueChange={(value) => {
                                        const availableColumns =
                                          availableVariables.find(
                                            (evalObject) =>
                                              evalObject.id ===
                                              form.watch(
                                                `mapping.${index}.langfuseObject`,
                                              ),
                                          )?.availableColumns;

                                        const column = availableColumns?.find(
                                          (column) => column.id === value,
                                        );

                                        field.onChange(column?.id);
                                      }}
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="대상 종류" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {availableVariables
                                          .find(
                                            (evalObject) =>
                                              evalObject.id ===
                                              form.watch(
                                                `mapping.${index}.langfuseObject`,
                                              ),
                                          )
                                          ?.availableColumns.map((column) => (
                                            <SelectItem
                                              value={column.id}
                                              key={column.id}
                                            >
                                              {column.name}
                                            </SelectItem>
                                          ))}
                                      </SelectContent>
                                    </Select>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              </div>
                            )}
                          />
                          {fieldHasJsonSelectorOption(
                            form.watch(`mapping.${index}.selectedColumnId`),
                          ) ? (
                            <FormField
                              control={form.control}
                              key={`${mappingField.id}-jsonSelector`}
                              name={`mapping.${index}.jsonSelector`}
                              render={({ field }) => {
                                const compatibilityWarning =
                                  getJsonPathCompatibilityWarning(field.value);

                                return (
                                  <div className="flex min-w-0 items-start gap-2">
                                    <VariableMappingDescription
                                      title="JsonPath"
                                      description="선택 사항: Trace에 저장된 JSON에서 고를 부분을 JsonPath로 적습니다. 비워 두면 JSON 전체를 Prompt에 넣습니다."
                                      href="https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge"
                                    />
                                    <FormItem className="min-w-0 flex-1">
                                      <FormControl>
                                        <Input
                                          {...field}
                                          value={field.value ?? ""}
                                          disabled={disabled}
                                          placeholder="선택"
                                        />
                                      </FormControl>
                                      <FormMessage>
                                        {compatibilityWarning}
                                      </FormMessage>
                                    </FormItem>
                                  </div>
                                );
                              }}
                            />
                          ) : undefined}
                        </Card>
                      ))
                    : // Simplified variable mapping for event/experiment targets
                      fields.map((mappingField, index) => (
                        <Card className="flex flex-col gap-2 p-4" key={index}>
                          <div
                            className={cn(
                              "text-sm font-bold",
                              getVariableColor(index),
                            )}
                          >
                            {"{{"}
                            {mappingField.templateVariable}
                            {"}}"}
                            <DocPopup
                              description="연결한 데이터로 바뀔 틀 속 변수입니다."
                              href="https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge"
                            >
                              {({ getTriggerProps }) => (
                                <DocPopupTrigger
                                  triggerProps={getTriggerProps()}
                                />
                              )}
                            </DocPopup>
                          </div>
                          {hideAdvancedSettings && (
                            <div className="flex min-w-0 items-start gap-2">
                              <VariableMappingDescription
                                title="대상"
                                description="데이터를 가져올 대상의 종류입니다."
                                href="https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge"
                              />
                              <div className="min-w-0 flex-1">
                                <Input
                                  value={
                                    isEventTarget(form.watch("target"))
                                      ? "Observation"
                                      : "평가 실행 항목"
                                  }
                                  disabled
                                />
                              </div>
                            </div>
                          )}
                          <FormField
                            control={form.control}
                            key={`${mappingField.id}-selectedColumnId`}
                            name={`mapping.${index}.selectedColumnId`}
                            render={({ field }) => {
                              // Filter columns based on target
                              // For observations (event), exclude experiment-specific fields
                              const availableColumns =
                                form.watch("target") === EvalTargetObject.EVENT
                                  ? eventTargetEvalVariableColumns
                                  : experimentTargetEvalVariableColumns;

                              return (
                                <div className="flex min-w-0 items-start gap-2">
                                  <VariableMappingDescription
                                    title="대상의 항목"
                                    description="틀에 넣을 Observation의 항목입니다."
                                    href="https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge"
                                  />
                                  <FormItem className="min-w-0 flex-1">
                                    <FormControl>
                                      <Select
                                        disabled={disabled}
                                        defaultValue={field.value ?? undefined}
                                        onValueChange={field.onChange}
                                      >
                                        <SelectTrigger>
                                          <SelectValue placeholder="항목 고르기" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {availableColumns.map((column) => (
                                            <SelectItem
                                              value={column.id}
                                              key={column.id}
                                            >
                                              {column.name}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                </div>
                              );
                            }}
                          />
                          {fieldHasJsonSelectorOption(
                            form.watch(`mapping.${index}.selectedColumnId`),
                          ) && (
                            <FormField
                              control={form.control}
                              key={`${mappingField.id}-jsonSelector`}
                              name={`mapping.${index}.jsonSelector`}
                              render={({ field }) => {
                                const compatibilityWarning =
                                  getJsonPathCompatibilityWarning(field.value);

                                return (
                                  <div className="flex min-w-0 items-start gap-2">
                                    <VariableMappingDescription
                                      title="JsonPath"
                                      description="선택 사항: JSON에서 고를 부분을 JsonPath로 적습니다. 비워 두면 JSON 전체를 Prompt에 넣습니다."
                                      href="https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge"
                                    />
                                    <FormItem className="min-w-0 flex-1">
                                      <FormControl>
                                        <Input
                                          {...field}
                                          value={field.value ?? ""}
                                          disabled={disabled}
                                          placeholder="선택"
                                        />
                                      </FormControl>
                                      <FormMessage>
                                        {compatibilityWarning}
                                      </FormMessage>
                                    </FormItem>
                                  </div>
                                );
                              }}
                            />
                          )}
                        </Card>
                      ))}
                </div>
              </div>
              {hasMappingArrayError ? <FormMessage /> : null}
            </>
          )}
        />
      </div>
    </Card>
  );
};
