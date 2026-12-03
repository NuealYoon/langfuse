import { promptsTableCols } from "@langfuse/shared";
import type { FilterConfig } from "@/src/features/filters/lib/filter-config";

export const promptFilterConfig: FilterConfig = {
  tableName: "prompts",

  columnDefinitions: promptsTableCols,

  defaultExpanded: ["type"],

  defaultSidebarCollapsed: true,

  facets: [
    {
      type: "categorical" as const,
      column: "type",
      label: "종류",
    },
    {
      type: "categorical" as const,
      column: "labels",
      label: "이름표",
    },
    {
      type: "categorical" as const,
      column: "tags",
      label: "태그",
    },
    {
      type: "numeric" as const,
      column: "version",
      label: "버전",
      min: 1,
      max: 100,
    },
  ],
};
