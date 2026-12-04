import { EvalTemplateType, type ColumnDefinition } from "@langfuse/shared";
import type { FilterConfig } from "@/src/features/filters/lib/filter-config";

const evaluatorStatusOptions = [
  { value: "ACTIVE", displayValue: "켜짐" },
  { value: "INACTIVE", displayValue: "꺼짐" },
  { value: "BLOCKED", displayValue: "막힘" },
];

const evaluatorTypeOptions = [
  {
    value: EvalTemplateType.LLM_AS_JUDGE,
    displayValue: "LLM-as-a-judge",
  },
  { value: EvalTemplateType.CODE, displayValue: "코드" },
  {
    value: EvalTemplateType.DECISION_MODEL,
    displayValue: "판정 모델",
  },
];

export const evaluatorTableFilterColumns: ColumnDefinition[] = [
  {
    name: "Name",
    id: "name",
    type: "stringOptions",
    internal: "name",
    options: [],
  },
  {
    name: "Status",
    id: "status",
    type: "stringOptions",
    internal: "status",
    options: evaluatorStatusOptions,
  },
  {
    name: "Type",
    id: "type",
    type: "stringOptions",
    internal: "type",
    options: evaluatorTypeOptions,
  },
  {
    name: "Model",
    id: "model",
    type: "stringOptions",
    internal: "model",
    options: [],
  },
  {
    name: "Creator",
    id: "creator",
    type: "stringOptions",
    internal: "creator",
    options: [],
  },
];

export const evaluationRuleTableFilterColumns: ColumnDefinition[] = [
  {
    name: "Name",
    id: "name",
    type: "stringOptions",
    internal: "name",
    options: [],
  },
  {
    name: "Creator",
    id: "creator",
    type: "stringOptions",
    internal: "creator",
    options: [],
  },
  {
    name: "Enabled",
    id: "enabled",
    type: "boolean",
    internal: "enabled",
  },
  {
    name: "Upgrade required",
    id: "upgradeRequired",
    type: "boolean",
    internal: "upgradeRequired",
  },
];

export const evaluatorTableFilterConfig: FilterConfig = {
  tableName: "evaluators-v2",
  columnDefinitions: evaluatorTableFilterColumns,
  defaultExpanded: ["status", "type"],
  facets: [
    { type: "categorical", column: "name", label: "이름" },
    { type: "categorical", column: "status", label: "상태" },
    { type: "categorical", column: "type", label: "종류" },
    { type: "categorical", column: "model", label: "모델" },
    { type: "categorical", column: "creator", label: "만든 사람" },
  ],
};

export const evaluationRuleTableFilterConfig: FilterConfig = {
  tableName: "evaluation-rules-v2",
  columnDefinitions: evaluationRuleTableFilterColumns,
  defaultExpanded: ["enabled"],
  facets: [
    { type: "categorical", column: "name", label: "이름" },
    { type: "categorical", column: "creator", label: "만든 사람" },
    {
      type: "boolean",
      column: "enabled",
      label: "켜짐",
      trueLabel: "켜짐",
      falseLabel: "꺼짐",
    },
    {
      type: "boolean",
      column: "upgradeRequired",
      label: "새 버전 필요",
      trueLabel: "필요",
      falseLabel: "필요 없음",
    },
  ],
};

export const evaluatorTableFilterOptions = {
  status: evaluatorStatusOptions,
  type: evaluatorTypeOptions,
};

export const evaluationRuleTableFilterOptions = {};
