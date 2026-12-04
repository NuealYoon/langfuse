import { datasetItemFilterColumns } from "@langfuse/shared";
import { fieldRegistryFromColumns } from "@/src/features/search-bar/lib/fields";

export const DATASET_ITEMS_FIELD_REGISTRY = fieldRegistryFromColumns(
  datasetItemFilterColumns,
  {
    id: "datasetItems",
    allowFreeText: true,
    defaultSearchType: ["id"],
    freeTextScopeLabel: "문항 ID",
    metadata: true,
    scores: false,
    traceScores: false,
    searchExamples: [
      "item ID",
      'content:"refund policy"',
      "metadata.region:eu",
    ],
    searchScopes: {
      content: {
        searchType: ["content"],
        label: "내용",
        description: "입력, 기대 답, 덧붙인 정보에서 찾기",
      },
      input: {
        searchType: ["input"],
        label: "입력",
        description: "입력에서만 찾기",
      },
      output: {
        searchType: ["output"],
        label: "기대 답",
        description: "기대 답에서만 찾기",
      },
      all: {
        searchType: ["id", "content"],
        label: "모든 칸",
        description: "문항 ID, 입력, 기대 답, 덧붙인 정보에서 찾기",
      },
    },
  },
);
