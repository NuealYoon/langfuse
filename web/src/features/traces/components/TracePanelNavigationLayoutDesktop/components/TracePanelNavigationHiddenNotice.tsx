/* eslint-disable @repo/no-null-render */
/**
 * HiddenObservationsNotice - Shows notification when observations are filtered by minimum level
 *
 * Displays:
 * - Count of hidden observations
 * - Current minimum observation level
 * - "Show all" link to reset filter to DEBUG level
 *
 * Only renders when hiddenObservationsCount > 0
 * Fixed height component placed below NavigationHeader
 */

import { ObservationLevel } from "@langfuse/shared";
import { Button } from "@/src/components/design-system/Button/Button";
import { useTraceData } from "@/src/features/traces/contexts/TraceDataProvider";
import { useViewPreferences } from "@/src/features/traces/contexts/ViewPreferencesProvider";

export function TracePanelNavigationHiddenNotice() {
  const { hiddenObservationsCount } = useTraceData();
  const { minObservationLevel, setMinObservationLevel } = useViewPreferences();

  const handleShowAll = () => {
    setMinObservationLevel(ObservationLevel.DEBUG);
  };

  // Only show when observations are hidden
  if (hiddenObservationsCount === 0) {
    return null;
  }

  return (
    <div className="flex shrink-0 items-center justify-end gap-1 border-b px-4 py-1">
      <span className="text-muted-foreground flex flex-col gap-1 text-xs sm:flex-row">
        <p>
          {minObservationLevel} 수준보다 낮아 숨긴 Observation이{" "}
          {hiddenObservationsCount}개 있습니다.
        </p>
        <Button
          variant="text"
          size="sm"
          text="모두 보기"
          onClick={handleShowAll}
        />
      </span>
    </div>
  );
}
