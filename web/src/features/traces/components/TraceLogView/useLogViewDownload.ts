/**
 * Hook for copy JSON functionality in LogView.
 *
 * Handles:
 * - Copy to clipboard (non-virtualized mode)
 * - Loading state management
 */

import { useState, useCallback } from "react";
import { stringify } from "@langfuse/shared";
import { copyTextToClipboard } from "@/src/utils/clipboard";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { showToast } from "@/src/features/notifications/showToast";
import { type ObservationIOData } from "./useLogViewAllObservationsIO";

export interface UseLogViewDownloadParams {
  /** Whether to use cached I/O only (vs loading all data) */
  isCacheOnly: boolean;
  /** Already loaded observation data (null if not loaded) */
  allObservationsData: ObservationIOData[] | null;
  /** Whether data is being loaded by useLogViewAllObservationsIO */
  isLoadingAllData: boolean;
  /** IDs of observations that failed to load */
  failedObservationIds: string[];
  /** Load all observation data (uses cache where available) */
  loadAllData: () => Promise<ObservationIOData[]>;
  /** Build data from tree + cache without fetching (for cache-only mode) */
  buildDataFromCache: () => ObservationIOData[];
}

/**
 * Hook for managing copy JSON functionality.
 */
export function useLogViewDownload({
  isCacheOnly,
  allObservationsData,
  isLoadingAllData,
  failedObservationIds,
  loadAllData,
  buildDataFromCache,
}: UseLogViewDownloadParams) {
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Copy JSON handler - uses cache only or loads all based on threshold.
  // Serializes through the shared stringify helper (not the raw
  // JSON.stringify) so \uXXXX escapes in string fields (e.g. Japanese
  // ingested with Python ensure_ascii=True) are decoded to real characters,
  // matching the server-side trace download route.
  const handleCopyJson = useCallback(async () => {
    if (isCacheOnly) {
      // Cache-only mode: build from tree + cache (no fetching)
      setIsActionLoading(true);
      setTimeout(() => {
        try {
          const data = buildDataFromCache();
          copyTextToClipboard(stringify(data, undefined, 2));
          showSuccessToast({
            operation: "trace_log.copy",
            title: "복사했습니다(불러온 것만)",
            description: "",
          });
        } finally {
          setIsActionLoading(false);
        }
      }, 0);
    } else {
      // Load all mode: fetch all data if needed
      if (allObservationsData) {
        copyTextToClipboard(stringify(allObservationsData, undefined, 2));
        // Show warning if some observations failed to load
        if (failedObservationIds.length > 0) {
          showToast({
            type: "WARNING",
            title: `복사했습니다. Observation ${failedObservationIds.length}개는 불러오지 못해 입력 · 출력이 빠졌습니다.`,
            analytics: {
              operation: "trace_log.copy",
              errorOrigin: "backend",
              errorCategory: "transient",
            },
          });
        } else {
          showSuccessToast({
            operation: "trace_log.copy",
            title: "복사했습니다",
            description: "",
          });
        }
      } else {
        setIsActionLoading(true);
        try {
          const data = await loadAllData();
          copyTextToClipboard(stringify(data, undefined, 2));
          // Check for failures after loading
          if (failedObservationIds.length > 0) {
            showToast({
              type: "WARNING",
              title: `복사했습니다. Observation ${failedObservationIds.length}개는 불러오지 못해 입력 · 출력이 빠졌습니다.`,
              analytics: {
                operation: "trace_log.copy",
                errorOrigin: "backend",
                errorCategory: "transient",
              },
            });
          } else {
            showSuccessToast({
              operation: "trace_log.copy",
              title: "복사했습니다",
              description: "",
            });
          }
        } finally {
          setIsActionLoading(false);
        }
      }
    }
  }, [
    isCacheOnly,
    allObservationsData,
    loadAllData,
    buildDataFromCache,
    failedObservationIds,
  ]);

  return {
    handleCopyJson,
    isActionLoading: isActionLoading || isLoadingAllData,
  };
}
