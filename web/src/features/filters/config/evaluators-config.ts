import { evalConfigsTableCols } from "@/src/server/api/definitions/evalConfigsTable";
import type { FilterConfig } from "@/src/features/filters/lib/filter-config";

export const evaluatorFilterConfig: FilterConfig = {
  tableName: "evaluators",

  columnDefinitions: evalConfigsTableCols,

  defaultExpanded: ["status"],

  defaultSidebarCollapsed: true,

  facets: [
    {
      type: "categorical" as const,
      column: "status",
      label: "상태",
    },
    {
      type: "categorical" as const,
      column: "target",
      label: "대상",
    },
    {
      type: "categorical" as const,
      column: "timeScope",
      label: "시간 범위",
    },
  ],
};
