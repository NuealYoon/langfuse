import {
  EvalTargetObject,
  type EvalTemplateSourceCodeLanguage,
  EvalTemplateType,
  type EvalTemplate,
} from "@langfuse/shared";

export const isCodeEvalTemplate = (
  template: Partial<Pick<EvalTemplate, "type">> | null | undefined,
) => template?.type === EvalTemplateType.CODE;

type CodeEvalCapabilities = {
  enabled: boolean;
  supportedSourceCodeLanguages: EvalTemplateSourceCodeLanguage[];
};

export const shouldShowEvalTemplate = (
  template: Partial<Pick<EvalTemplate, "type" | "sourceCodeLanguage">>,
  codeEvalCapabilities: CodeEvalCapabilities,
) => {
  if (!isCodeEvalTemplate(template)) return true;

  return (
    codeEvalCapabilities.enabled &&
    Boolean(
      template.sourceCodeLanguage &&
      codeEvalCapabilities.supportedSourceCodeLanguages.includes(
        template.sourceCodeLanguage,
      ),
    )
  );
};

export const CODE_EVAL_ESCAPE_CONFIRM_MESSAGE =
  "코드 편집기를 닫을까요? 저장하지 않은 내용은 사라집니다.";

export function resolveCodeEvalTarget(target: EvalTargetObject) {
  if (target === EvalTargetObject.TRACE) return EvalTargetObject.EVENT;
  if (target === EvalTargetObject.DATASET) return EvalTargetObject.EXPERIMENT;
  return target;
}
