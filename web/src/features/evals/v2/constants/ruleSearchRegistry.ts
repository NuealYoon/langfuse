import { eventsEvalFilterColumns } from "@langfuse/shared";

import { fieldRegistryFromColumns } from "@/src/features/search-bar/lib/fields";

/**
 * Derived from the same columns the rule service validates. The overlay only
 * contains grammar-specific aliases and copy that ColumnDefinition does not.
 */
export const RULE_FIELD_REGISTRY = fieldRegistryFromColumns(
  eventsEvalFilterColumns,
  {
    id: "evaluationRules",
    allowFreeText: false,
    aiFilterPrompt: true,
    searchExamples: [
      "level:ERROR",
      "-env:dev",
      "tags:billing",
      "type:GENERATION",
    ],
    metadata: true,
    aiContextFields: [
      { observedOptionsKey: "type", promptLabel: "type" },
      { observedOptionsKey: "level", promptLabel: "level" },
      { observedOptionsKey: "environment", promptLabel: "environment" },
      { observedOptionsKey: "traceName", promptLabel: "traceName" },
      { observedOptionsKey: "name", promptLabel: "name" },
      {
        observedOptionsKey: "providedModelName",
        promptLabel: "providedModelName (model)",
      },
      { observedOptionsKey: "promptName", promptLabel: "promptName" },
      { observedOptionsKey: "release", promptLabel: "release" },
      {
        observedOptionsKey: "experimentName",
        promptLabel: "experimentName",
      },
      { observedOptionsKey: "traceTags", promptLabel: "tags" },
      {
        observedOptionsKey: "calledToolNames",
        promptLabel: "calledToolNames",
      },
      {
        observedOptionsKey: "experimentDatasetId",
        promptLabel: "experimentDatasetId (dataset)",
      },
    ],
    fields: {
      environment: { aliases: ["env"] },
      statusMessage: {
        aliases: ["statusmessage", "status_message", "status"],
      },
      providedModelName: {
        aliases: ["providedmodelname", "provided_model_name", "model"],
      },
      promptName: { aliases: ["promptname", "prompt_name", "prompt"] },
      promptVersion: { aliases: ["promptversion", "prompt_version"] },
      traceName: { aliases: ["tracename", "trace_name"] },
      userId: { aliases: ["userid", "user_id", "user"] },
      sessionId: { aliases: ["sessionid", "session_id", "session"] },
      tags: { aliases: ["tag", "tracetags", "trace_tags"] },
      experimentDatasetId: {
        aliases: [
          "dataset",
          "datasetid",
          "dataset_id",
          "experimentdatasetid",
          "experiment_dataset_id",
        ],
      },
      isRootObservation: {
        aliases: ["isrootobservation", "is_root_observation", "root"],
        negatedLabel: "맨 위 Observation이 아님",
      },
      experimentId: { aliases: ["experimentid", "experiment_id"] },
      experimentName: {
        aliases: ["experimentname", "experiment_name", "experiment"],
      },
      isExperimentItemRootSpan: {
        aliases: [
          "isexperimentitemrootspan",
          "is_experiment_item_root_span",
          "experimentroot",
        ],
        negatedLabel: "평가 실행 항목의 맨 위 span이 아님",
      },
      calledToolNames: {
        aliases: [
          "calledtoolnames",
          "called_tool_names",
          "calledtools",
          "called_tools",
        ],
      },
      toolCalls: { aliases: ["toolcalls", "tool_calls"] },
    },
  },
);
