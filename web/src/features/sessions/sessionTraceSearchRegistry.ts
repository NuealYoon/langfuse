import {
  sessionTraceFilterColumns,
  sessionTraceFilterSchema,
} from "@langfuse/shared";
import { fieldRegistryFromColumns } from "@/src/features/search-bar/lib/fields";

export const SESSION_TRACE_FIELD_REGISTRY = fieldRegistryFromColumns(
  sessionTraceFilterColumns,
  {
    id: "sessionTraces",
    allowFreeText: false,
    allowPresence: false,
    defaultSearchType: [],
    metadata: false,
    searchPlaceholder: "Observation 거르기… 예: level:=ERROR",
    searchExamples: [
      "name:=agent",
      "traceName:=chat",
      "type:=GENERATION",
      "level:=ERROR",
      "environment:=production",
      "isRootObservation:true",
    ],
    fields: {
      name: {
        aliases: ["observationName"],
        operators: ["=", "exact", "~"],
        negatedOperators: ["=", "exact", "~"],
      },
      traceName: {
        operators: ["=", "exact", "~"],
        negatedOperators: ["=", "exact", "~"],
      },
      type: {
        operators: ["exact"],
        negatedOperators: [],
        suggestObservedValues: true,
        exactSuggestions: true,
      },
      level: { operators: ["=", "exact"], negatedOperators: [] },
      isRootObservation: { operators: ["=", "exact"] },
    },
    filterStateErrors: (filters) =>
      sessionTraceFilterSchema.safeParse(filters).success
        ? []
        : ["Session의 Observation에는 이 필터를 쓸 수 없습니다."],
  },
);
