import React, { useCallback } from "react";
import { Button } from "@/src/components/ui/button";
import { KeyboardShortcut } from "@/src/components/design-system/KeyboardShortcut/KeyboardShortcut";
import { Play } from "@langfuse/icons";
import { ResetPlaygroundButton } from "@/src/features/playground/page/components/ResetPlaygroundButton";
import { useWindowCoordination } from "@/src/features/playground/page/hooks/useWindowCoordination";
import { usePersistedWindowIds } from "@/src/features/playground/page/hooks/usePersistedWindowIds";
import useCommandEnter from "@/src/features/playground/page/hooks/useCommandEnter";
import { type MultiWindowState } from "@/src/features/playground/page/types";
import Page from "@/src/components/layouts/Page";
import MultiWindowPlayground from "@/src/features/playground/page/components/MultiWindowPlayground";
import { NoModelConfiguredAlert } from "@/src/features/playground/page/components/NoModelConfiguredAlert";
import { MessageSearchProvider } from "@/src/components/ChatMessages/messageSearch/context";
import { MessageSearchToolbar } from "@/src/components/ChatMessages/messageSearch/toolbar";
import useProjectIdFromURL from "@/src/hooks/useProjectIdFromURL";
import { Spinner } from "@/src/components/design-system/Spinner/Spinner";

/**
 * PlaygroundPage Component
 *
 * Main playground page that provides the multi-window playground experience
 * for prompt testing and comparison. Manages window state at the page level
 * to enable header controls integration.
 *
 * Key Features:
 * - Multi-window playground for side-by-side comparison
 * - Integrated header controls for window management
 * - Global execution controls (Run All, Stop All)
 * - Window count display and management
 * - Reset playground functionality for starting fresh
 * - Persistent window IDs across page refreshes
 *
 * Architecture:
 * - Page-level window state management
 * - Header integration with multi-window controls
 * - Global coordination through useWindowCoordination hook
 * - Clean single-header design
 */
export default function PlaygroundPage() {
  const projectId = useProjectIdFromURL();
  const { windowIds, isLoaded, addWindowWithCopy, removeWindowId } =
    usePersistedWindowIds();

  // Global coordination hook for managing window actions
  const {
    executeAllWindows,
    getExecutionStatus,
    isExecutingAll: globalIsExecutingAll,
    hasAnyModelConfigured,
  } = useWindowCoordination();

  /**
   * Add a new window to the playground
   * @param sourceWindowId - Optional source window ID to copy state from. If not provided, copies from the most recent window.
   */
  const addWindow = useCallback(
    (sourceWindowId?: string) => {
      const newWindowId = addWindowWithCopy(sourceWindowId);
      if (newWindowId) {
        console.log(`Added new window: ${newWindowId}`);
      } else {
        console.warn("Failed to add new window");
      }
    },
    [addWindowWithCopy],
  );

  /**
   * Remove a window from the playground
   */
  const removeWindow = useCallback(
    (windowId: string) => {
      removeWindowId(windowId);
    },
    [removeWindowId],
  );

  /**
   * Handle global execution of all windows
   */
  const handleExecuteAll = useCallback(() => {
    executeAllWindows();
  }, [executeAllWindows]);

  // Handle command+enter for "Run All" button
  useCommandEnter(!globalIsExecutingAll, async () => {
    executeAllWindows();
  });

  const getMessageSearchPageLabel = useCallback(
    (_pageId: string, pageIndex: number) =>
      windowIds.length > 1 ? `창 ${pageIndex + 1}` : null,
    [windowIds.length],
  );

  // Don't render until window IDs are loaded
  if (!isLoaded) {
    return (
      <Page
        withPadding={false}
        headerProps={{
          title: "시험해 보기",
          help: {
            description: "여러 창에서 Prompt를 시험하고 고쳐 보는 곳입니다",
            href: "https://langfuse.com/docs/prompt-management/features/playground",
          },
        }}
      >
        <div className="flex h-full items-center justify-center">
          <Spinner size="xl" />
        </div>
      </Page>
    );
  }

  // Execution status and control states
  const executionStatus = globalIsExecutingAll
    ? getExecutionStatus() || `창 ${windowIds.length}개 실행 중`
    : getExecutionStatus();
  const isRunAllDisabled = globalIsExecutingAll || !hasAnyModelConfigured;

  const windowState: MultiWindowState = {
    windowIds,
    isExecutingAll: globalIsExecutingAll,
  };

  return (
    <MessageSearchProvider
      pageIds={windowIds}
      getPageLabel={getMessageSearchPageLabel}
    >
      <Page
        scrollable={false}
        withPadding={false}
        headerProps={{
          title: "시험해 보기",
          help: {
            description: "여러 창에서 Prompt를 시험하고 고쳐 보는 곳입니다",
            href: "https://langfuse.com/docs/prompt-management/features/playground",
          },
          actionButtonsRight: (
            <div className="flex flex-nowrap items-center gap-2">
              <MessageSearchToolbar className="max-w-96" />

              {/* Window Count Display - Hidden on mobile */}
              <div className="text-muted-foreground hidden items-center gap-2 text-sm md:flex">
                <span className="whitespace-nowrap">
                  창 {windowIds.length}개
                </span>
                {executionStatus && (
                  <>
                    <span className="hidden sm:inline">•</span>
                    <div className="flex items-center gap-1">
                      <Spinner size="xxs" />
                      <span className="hidden whitespace-nowrap sm:inline">
                        {executionStatus}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Multi-Window Controls - Hidden on mobile */}
              <Button
                variant="outline"
                onClick={handleExecuteAll}
                disabled={isRunAllDisabled}
                className="hidden shrink-0 gap-1 md:flex"
                title={
                  !hasAnyModelConfigured
                    ? "프로젝트 설정에서 모델을 먼저 설정하세요"
                    : "모든 창을 한꺼번에 실행합니다"
                }
              >
                {globalIsExecutingAll ? (
                  <Spinner size="xxs" />
                ) : (
                  <Play size="base" color="default" />
                )}
                <span className="hidden items-center gap-1 lg:inline-flex">
                  <span>모두 실행</span>
                  <KeyboardShortcut keys={["Mod", "Enter"]} />
                </span>
              </Button>

              {/* Reset Playground Button */}
              <ResetPlaygroundButton />
            </div>
          ),
        }}
      >
        <div className="flex h-full flex-col">
          {!hasAnyModelConfigured && projectId && (
            <NoModelConfiguredAlert projectId={projectId} />
          )}
          <div className="flex-1 overflow-hidden">
            <MultiWindowPlayground
              windowState={windowState}
              onRemoveWindow={removeWindow}
              onAddWindow={addWindow}
            />
          </div>
        </div>
      </Page>
    </MessageSearchProvider>
  );
}
