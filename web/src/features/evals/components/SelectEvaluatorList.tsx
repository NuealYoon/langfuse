/* eslint-disable no-nested-ternary, @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { Fragment, type ReactNode, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { api } from "@/src/utils/api";
import { cn } from "@/src/utils/tailwind";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import { Bot, Check, Code2 } from "@langfuse/icons";
import { EvaluatorSelector } from "./EvaluatorSelector";
import { EvalTemplateForm } from "./EvalTemplateForm";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { Card } from "@/src/components/ui/card";
import { Skeleton } from "@/src/components/ui/skeleton";
import {
  EvalTemplateSourceCodeLanguage,
  EvalTemplateType,
  type EvalTemplate,
} from "@langfuse/shared";
import { getDefaultCodeEvalSource } from "@/src/features/evals/utils/code-eval-template-starter-examples";
import { useIsCodeEvalEnabled } from "@/src/features/evals/hooks/useIsCodeEvalEnabled";
import { CODE_EVAL_ESCAPE_CONFIRM_MESSAGE } from "@/src/features/evals/utils/code-eval-template-utils";
import { InlineDefaultEvalModelSetup } from "@/src/features/evals/components/default-eval-model-setup";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/src/components/ui/breadcrumb";

type SelectEvaluatorListProps = {
  projectId: string;
};

type CreateEvaluatorStep = "connection" | "define";

export function SelectEvaluatorList({ projectId }: SelectEvaluatorListProps) {
  const router = useRouter();
  const createDialogSessionRef = useRef(0);
  const [isCreateTemplateOpen, setIsCreateTemplateOpen] = useState(false);
  const [customEvaluatorType, setCustomEvaluatorType] = useState<
    typeof EvalTemplateType.LLM_AS_JUDGE | typeof EvalTemplateType.CODE | null
  >(null);
  const [createEvaluatorStep, setCreateEvaluatorStep] =
    useState<CreateEvaluatorStep>("define");
  const [useLlmCreateWizard, setUseLlmCreateWizard] = useState(false);
  const [defaultModelConfiguredInDialog, setDefaultModelConfiguredInDialog] =
    useState(false);
  const codeEvalCapabilities = useIsCodeEvalEnabled();
  const { enabled: isCodeEvalEnabled } = codeEvalCapabilities;

  const handleSelectEvaluator = (template: EvalTemplate) => {
    router.push(
      `/project/${projectId}/evals/legacy/new?evaluator=${template.id}`,
    );
  };

  // Fetch templates
  const templates = api.evals.latestTemplates.useQuery(
    {
      projectId,
    },
    {
      enabled: Boolean(projectId),
    },
  );

  const utils = api.useUtils();
  const defaultModel = api.defaultLlmModel.fetchDefaultModel.useQuery(
    { projectId },
    { enabled: Boolean(projectId) },
  );
  const hasDefaultEvalModel =
    Boolean(defaultModel.data) || defaultModelConfiguredInDialog;

  const handleOpenCreateEvaluator = (
    type: typeof EvalTemplateType.LLM_AS_JUDGE | typeof EvalTemplateType.CODE,
  ) => {
    const shouldUseWizard =
      type === EvalTemplateType.LLM_AS_JUDGE && !hasDefaultEvalModel;

    setCustomEvaluatorType(type);
    setUseLlmCreateWizard(shouldUseWizard);
    setCreateEvaluatorStep(shouldUseWizard ? "connection" : "define");
    createDialogSessionRef.current += 1;
    setIsCreateTemplateOpen(true);
  };

  useEffect(() => {
    if (
      isCreateTemplateOpen &&
      customEvaluatorType === EvalTemplateType.LLM_AS_JUDGE &&
      useLlmCreateWizard &&
      defaultModel.data
    ) {
      setCreateEvaluatorStep("define");
    }
  }, [
    customEvaluatorType,
    defaultModel.data,
    isCreateTemplateOpen,
    useLlmCreateWizard,
  ]);

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.data?.templates.find((t) => t.id === templateId);
    if (template) {
      handleSelectEvaluator(template);
    }
  };
  const createDialogSession = createDialogSessionRef.current;

  return (
    <>
      <div className="mb-4 flex max-h-full min-h-0 flex-col gap-5">
        <div className="shrink-0 space-y-2">
          <h2 className="text-base font-bold">처음부터 만들기</h2>
          <div className="flex flex-wrap gap-3">
            {isCodeEvalEnabled ? (
              <Button
                type="button"
                variant="outline"
                className="h-auto min-h-24 w-full justify-start gap-3 px-4 py-4 text-left whitespace-normal sm:w-[360px]"
                onClick={() => handleOpenCreateEvaluator(EvalTemplateType.CODE)}
              >
                <Code2 size="base" color="default" />
                <span className="flex flex-col gap-1">
                  <span className="font-bold">코드 평가자</span>
                  <span className="text-muted-foreground text-sm font-normal">
                    코드로 Langfuse 점수를 만듭니다.
                  </span>
                </span>
              </Button>
            ) : null}
            <Button
              type="button"
              variant="outline"
              className="h-auto min-h-24 w-full justify-start gap-3 px-4 py-4 text-left whitespace-normal sm:w-[360px]"
              onClick={() =>
                handleOpenCreateEvaluator(EvalTemplateType.LLM_AS_JUDGE)
              }
            >
              <Bot size="base" color="default" />
              <span className="flex flex-col gap-1">
                <span className="font-bold">LLM-as-a-judge 평가자</span>
                <span className="text-muted-foreground text-sm font-normal">
                  Prompt와 모델로 Trace나 Observation에 점수를 매깁니다.
                </span>
              </span>
            </Button>
          </div>
        </div>

        <div className="flex max-h-full min-h-0 flex-col gap-2">
          <h2 className="shrink-0 text-base font-bold">있는 것 쓰기</h2>
          <Card className="grid max-h-full min-h-0 grid-rows-[minmax(0,1fr)_auto] overflow-y-auto p-3">
            <div className="flex min-h-0 flex-col overflow-hidden">
              {templates.isLoading ? (
                <Skeleton className="h-full w-full" />
              ) : templates.isError ? (
                <div className="text-destructive py-8 text-center">
                  오류: {templates.error.message}
                </div>
              ) : templates.data?.templates.length === 0 ? (
                <div className="text-muted-foreground py-8 text-center">
                  평가자가 없습니다. 새 평가자를 만들어 시작하세요.
                </div>
              ) : (
                <div className="flex-1 overflow-hidden">
                  <EvaluatorSelector
                    projectId={projectId}
                    evalTemplates={templates.data?.templates || []}
                    showMissingProviderWarning={false}
                    onTemplateSelect={(templateId) =>
                      handleTemplateSelect(templateId)
                    }
                  />
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      <Dialog
        open={isCreateTemplateOpen}
        onOpenChange={(open) => {
          setIsCreateTemplateOpen(open);
          if (!open) {
            createDialogSessionRef.current += 1;
            setCustomEvaluatorType(null);
            setCreateEvaluatorStep("define");
            setUseLlmCreateWizard(false);
            setDefaultModelConfiguredInDialog(false);
          }
        }}
      >
        <DialogContent
          className="max-h-[90vh] max-w-(--breakpoint-md) overflow-y-auto"
          confirmCloseOnEscape={
            customEvaluatorType === EvalTemplateType.CODE
              ? CODE_EVAL_ESCAPE_CONFIRM_MESSAGE
              : undefined
          }
        >
          <DialogHeader>
            <DialogTitle>새 평가자 만들기</DialogTitle>
            {useLlmCreateWizard ? (
              <DialogDescription>
                LLM 연결을 먼저 만들고 평가자를 정하세요.
              </DialogDescription>
            ) : null}
          </DialogHeader>
          {useLlmCreateWizard ? (
            <CreateLlmEvaluatorWizard
              projectId={projectId}
              activeStep={createEvaluatorStep}
              hasDefaultEvalModel={hasDefaultEvalModel}
              onStepChange={setCreateEvaluatorStep}
              onProviderConfigured={() => {
                if (createDialogSessionRef.current !== createDialogSession) {
                  return;
                }
                setDefaultModelConfiguredInDialog(true);
                setCreateEvaluatorStep("define");
              }}
              renderEvalTemplateForm={(shouldUseDefaultModel) => (
                <CreateEvaluatorTemplateForm
                  key={`llm-${shouldUseDefaultModel ? "default" : "custom"}`}
                  projectId={projectId}
                  customEvaluatorType={EvalTemplateType.LLM_AS_JUDGE}
                  shouldUseDefaultModel={shouldUseDefaultModel}
                  onSuccess={(newTemplate) => {
                    if (
                      createDialogSessionRef.current !== createDialogSession
                    ) {
                      return;
                    }
                    setIsCreateTemplateOpen(false);
                    setCustomEvaluatorType(null);
                    setUseLlmCreateWizard(false);
                    utils.evals.latestTemplates.invalidate();
                    if (newTemplate) {
                      handleSelectEvaluator(newTemplate);
                    }
                  }}
                />
              )}
            />
          ) : (
            <CreateEvaluatorTemplateForm
              key={customEvaluatorType ?? "custom-evaluator"}
              projectId={projectId}
              customEvaluatorType={
                customEvaluatorType ?? EvalTemplateType.LLM_AS_JUDGE
              }
              onSuccess={(newTemplate) => {
                if (createDialogSessionRef.current !== createDialogSession) {
                  return;
                }
                setIsCreateTemplateOpen(false);
                setCustomEvaluatorType(null);
                utils.evals.latestTemplates.invalidate();
                if (newTemplate) {
                  handleSelectEvaluator(newTemplate);
                }
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function CreateLlmEvaluatorWizard({
  projectId,
  activeStep,
  hasDefaultEvalModel,
  onStepChange,
  onProviderConfigured,
  renderEvalTemplateForm,
}: {
  projectId: string;
  activeStep: CreateEvaluatorStep;
  hasDefaultEvalModel: boolean;
  onStepChange: (step: CreateEvaluatorStep) => void;
  onProviderConfigured: () => void;
  renderEvalTemplateForm: (shouldUseDefaultModel: boolean) => ReactNode;
}) {
  const steps: Array<{ id: CreateEvaluatorStep; label: string }> = [
    { id: "connection", label: "LLM 연결 만들기" },
    { id: "define", label: "평가자 정하기" },
  ];
  const shouldUseDefaultModel = hasDefaultEvalModel;

  return (
    <>
      <Breadcrumb className="px-4 py-2">
        <BreadcrumbList>
          {steps.map((step, index) => {
            const isActive = step.id === activeStep;
            const isComplete = step.id === "connection" && hasDefaultEvalModel;
            const canNavigateToStep =
              step.id === "connection" || hasDefaultEvalModel;

            return (
              <Fragment key={step.id}>
                <BreadcrumbItem>
                  {isActive ? (
                    <BreadcrumbPage className="flex items-center font-bold">
                      {isComplete ? (
                        <Check
                          size="base"
                          __rawClassName="text-dark-green mr-1.5"
                        />
                      ) : null}
                      {index + 1}. {step.label}
                    </BreadcrumbPage>
                  ) : !canNavigateToStep ? (
                    <BreadcrumbPage className="text-muted-foreground flex items-center">
                      {index + 1}. {step.label}
                    </BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink
                      onClick={() => onStepChange(step.id)}
                      className="flex cursor-pointer items-center"
                    >
                      {isComplete ? (
                        <Check
                          size="base"
                          __rawClassName="text-dark-green mr-1.5"
                        />
                      ) : null}
                      {index + 1}. {step.label}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {index < steps.length - 1 ? <BreadcrumbSeparator /> : null}
              </Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>

      <DialogBody
        className={cn("space-y-4", activeStep !== "connection" && "hidden")}
      >
        <p className="text-muted-foreground text-sm">
          LLM-as-a-judge 평가자로 점수를 매기려면 LLM 연결이 필요합니다.
          프로젝트의 기본 연결을 정하면 평가자를 계속 만들 수 있습니다.
        </p>
        <InlineDefaultEvalModelSetup
          projectId={projectId}
          onSuccess={onProviderConfigured}
          submitLabel="저장하고 계속"
        />
      </DialogBody>
      <div className={cn(activeStep !== "define" && "hidden")}>
        {renderEvalTemplateForm(shouldUseDefaultModel)}
      </div>
    </>
  );
}

function CreateEvaluatorTemplateForm({
  projectId,
  customEvaluatorType,
  shouldUseDefaultModel,
  onSuccess,
}: {
  projectId: string;
  customEvaluatorType:
    | typeof EvalTemplateType.LLM_AS_JUDGE
    | typeof EvalTemplateType.CODE;
  shouldUseDefaultModel?: boolean;
  onSuccess: (newTemplate?: EvalTemplate) => void;
}) {
  return (
    <EvalTemplateForm
      projectId={projectId}
      preventRedirect={true}
      isEditing={true}
      useDialog={true}
      templateTypeSelectorMode={
        customEvaluatorType === EvalTemplateType.CODE ? "code-only" : "hidden"
      }
      preFilledFormValues={{
        name: "",
        type: customEvaluatorType,
        prompt: "",
        vars: [],
        ...(customEvaluatorType === EvalTemplateType.LLM_AS_JUDGE &&
        shouldUseDefaultModel !== undefined
          ? { shouldUseDefaultModel }
          : {}),
        ...(customEvaluatorType === EvalTemplateType.CODE
          ? {
              sourceCode: getDefaultCodeEvalSource(
                EvalTemplateSourceCodeLanguage.TYPESCRIPT,
              ),
              sourceCodeLanguage: EvalTemplateSourceCodeLanguage.TYPESCRIPT,
            }
          : {}),
      }}
      onFormSuccess={(newTemplate) => {
        onSuccess(newTemplate);
        showSuccessToast({
          operation: "evaluator.create",
          title: "평가자를 만들었습니다",
          description: "이제 이 평가자를 쓸 수 있습니다.",
        });
      }}
    />
  );
}
