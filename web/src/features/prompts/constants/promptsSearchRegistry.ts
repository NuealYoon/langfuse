import { promptFilterConfig } from "@/src/features/filters/config/prompts-config";
import { fieldRegistryFromColumns } from "@/src/features/search-bar/lib/fields";

const facetColumns = new Set(
  promptFilterConfig.facets.map((facet) => facet.column),
);

export const PROMPTS_FIELD_REGISTRY = fieldRegistryFromColumns(
  promptFilterConfig.columnDefinitions.filter((column) =>
    facetColumns.has(column.id),
  ),
  {
    id: "prompts",
    allowFreeText: true,
    defaultSearchType: ["id"],
    freeTextScopeLabel: "Prompt 이름과 태그",
    searchScopes: {
      content: {
        searchType: ["content"],
        label: "Prompt 내용",
        description: "Prompt 내용에서만 찾기",
      },
      all: {
        searchType: ["id", "content"],
        label: "이름, 태그, 내용",
        description: "Prompt 이름, 태그, 내용에서 찾기",
      },
    },
    recentSearches: true,
    searchExamples: ["type:chat", "labels:production", "version:>1"],
    fields: {
      labels: { aliases: ["label"] },
      tags: { aliases: ["tag"] },
    },
  },
);
