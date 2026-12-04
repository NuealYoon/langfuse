import { type ScoreData } from "./types";
import {
  type ScoreDataTypeType,
  type ScoreTargetTrace,
  type ScoreTarget,
  type ScoreTargetSession,
  ScoreDataTypeEnum,
} from "@langfuse/shared";

export const isNumericDataType = (dataType: ScoreDataTypeType) =>
  dataType === ScoreDataTypeEnum.NUMERIC;

export const isCategoricalDataType = (dataType: ScoreDataTypeType) =>
  dataType === ScoreDataTypeEnum.CATEGORICAL;

export const isBooleanDataType = (dataType: ScoreDataTypeType) =>
  dataType === ScoreDataTypeEnum.BOOLEAN;

export const isTextDataType = (dataType: ScoreDataTypeType) =>
  dataType === ScoreDataTypeEnum.TEXT;

export const isScoreUnsaved = (scoreId?: string | null): boolean => !scoreId;

export const toOrderedScoresList = (list: ScoreData[]): ScoreData[] =>
  list.sort((a, b) => a.key.localeCompare(b.key));

export const isTraceScore = (
  scoreTarget: ScoreTarget,
): scoreTarget is ScoreTargetTrace => scoreTarget.type === "trace";

export const isSessionScore = (
  scoreTarget: ScoreTarget,
): scoreTarget is ScoreTargetSession => scoreTarget.type === "session";

export const formatAnnotateDescription = <Target extends ScoreTarget>(
  scoreTarget: Target,
): string => {
  let sourceEntity = "Session";
  if (isTraceScore(scoreTarget)) {
    sourceEntity = scoreTarget.observationId ? "Observation" : "Trace";
  }
  return `${sourceEntity}에 점수를 매겨 여러 기준의 사람 평가를 남깁니다.`;
};

export function formatScoreRange(
  min: number | null | undefined,
  max: number | null | undefined,
) {
  if (min != null && max != null) return `${min} – ${max}`;
  if (min != null) return `${min} 이상`;
  if (max != null) return `${max} 이하`;
  return "숫자를 적으세요";
}
