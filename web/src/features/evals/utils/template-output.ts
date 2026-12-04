import {
  PersistedEvalOutputDefinitionSchema,
  resolvePersistedEvalOutputDefinition,
  ScoreDataTypeEnum,
} from "@langfuse/shared";

export const getTemplateResultType = (outputDefinition: unknown) => {
  if (typeof outputDefinition !== "object" || outputDefinition === null) {
    return "알 수 없음";
  }

  const hasStructuredOutputMarkers =
    "version" in outputDefinition || "dataType" in outputDefinition;
  const hasLegacyOutputMarkers =
    "reasoning" in outputDefinition || "score" in outputDefinition;

  if (!hasStructuredOutputMarkers && !hasLegacyOutputMarkers) {
    return "알 수 없음";
  }

  const parsedOutputDefinition =
    PersistedEvalOutputDefinitionSchema.safeParse(outputDefinition);

  if (!parsedOutputDefinition.success) {
    return "알 수 없음";
  }

  switch (
    resolvePersistedEvalOutputDefinition(parsedOutputDefinition.data).dataType
  ) {
    case ScoreDataTypeEnum.CATEGORICAL:
      return "분류";
    case ScoreDataTypeEnum.BOOLEAN:
      return "참 · 거짓";
    default:
      return "숫자";
  }
};
