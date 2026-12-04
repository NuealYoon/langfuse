import { DetailPageNav } from "@/src/features/navigate-detail-pages/DetailPageNav";
import { useRouter } from "next/router";
import { ErrorPage } from "@/src/components/error-page";
import { TraceDetailActions } from "@/src/features/traces/components/TraceDetailActions";
import { useTraceDetailData } from "@/src/features/traces/hooks/useTraceDetailData";
import Page from "@/src/components/layouts/Page";
import { TraceDetailBody } from "@/src/features/traces/components/TraceDetailBody";
import { useSession } from "next-auth/react";
import { useIsAuthenticatedAndProjectMember } from "@/src/features/auth/hooks";
import { Button } from "@/src/components/ui/button";
import Link from "next/link";
import { stripBasePath } from "@/src/utils/redirect";
import { Badge } from "@/src/components/design-system/Badge/Badge";
import { useReadPath } from "@/src/features/events/hooks/useReadPath";
import useIsFeatureEnabled from "@/src/features/feature-flags/hooks/useIsFeatureEnabled";
import { getTraceScopeTabs } from "./fns/getTraceScopeTabs";
import { getTraceScopeQuery } from "./fns/getTraceScopeQuery";
import { resolveTraceScope } from "./fns/resolveTraceScope";
import { api } from "@/src/utils/api";

export function TracePage({
  traceId,
  timestamp,
}: {
  traceId: string;
  timestamp?: Date;
}) {
  const router = useRouter();
  const utils = api.useUtils();
  const session = useSession();
  const { isV4 } = useReadPath();
  const routeProjectId = (router.query.projectId as string) ?? "";
  const unifiedTraceSessionViewEnabled = useIsFeatureEnabled(
    "unifiedTraceSessionView",
    { projectId: routeProjectId },
  );

  // Shared, beta-aware fetch (same hook the peek uses).
  const trace = useTraceDetailData({
    projectId: routeProjectId,
    traceId,
    timestamp,
  });

  const projectIdForAccessCheck = trace.data?.projectId ?? routeProjectId;
  const hasProjectAccess = useIsAuthenticatedAndProjectMember(
    projectIdForAccessCheck,
  );

  if (trace.isUnauthorized)
    return <ErrorPage message="이 Trace를 볼 권한이 없습니다." />;

  if (trace.isNotFound)
    return (
      <ErrorPage
        title="Trace가 없습니다"
        message="아직 처리하는 중이거나 지워진 Trace입니다."
        additionalButton={{
          label: "다시 시도",
          onClick: () => window.location.reload(),
        }}
      />
    );

  const isSharedTrace = trace.data?.public ?? false;
  const showPublicIndicators = isSharedTrace && !hasProjectAccess;
  const encodedTargetPath = encodeURIComponent(
    stripBasePath(router.asPath || "/"),
  );
  const leadingControl = (() => {
    if (showPublicIndicators) {
      if (session.status === "authenticated") {
        return (
          <Button
            asChild
            size="sm"
            variant="outline"
            title="Langfuse로 돌아가기"
            className="px-3"
          >
            <Link href="/">Langfuse</Link>
          </Button>
        );
      }
      return (
        <Button
          asChild
          size="sm"
          variant="default"
          title="Langfuse에 로그인"
          className="px-3"
        >
          <Link href={`/auth/sign-in?targetPath=${encodedTargetPath}`}>
            로그인
          </Link>
        </Button>
      );
    }
    return undefined;
  })();
  const traceContext = router.query.peek !== undefined ? "peek" : "fullscreen";
  const sharedBadge = showPublicIndicators ? (
    <Badge color="outline" text="공개" />
  ) : undefined;
  const sessionId = trace.data?.sessionId;
  const { canSelectSession, isSessionScope, showScopeToggle } =
    resolveTraceScope({
      unifiedTraceSessionViewEnabled,
      isV4,
      isProjectMember: hasProjectAccess,
      sessionId,
      aggregation: router.query.aggregation,
      context: traceContext,
    });

  const headerProps = {
    // Trace titles follow the route while the previous trace is kept as placeholder.
    title: isSessionScope && sessionId ? sessionId : traceId,
    itemType: isSessionScope ? "SESSION" : "TRACE",
    titleTabs: showScopeToggle
      ? getTraceScopeTabs({
          value: isSessionScope ? "session" : "trace",
          canSelectSession,
          onValueChange: (next) => {
            const query = getTraceScopeQuery(
              router.query,
              next,
              [
                ...(trace.data?.observations ?? []),
                ...(sessionId
                  ? (utils.sessions.observationsForSessionFromEvents.getData({
                      projectId: routeProjectId,
                      sessionId,
                    })?.observations ?? [])
                  : []),
              ],
              sessionId
                ? utils.sessions.tracesFromEvents.getData({
                    projectId: routeProjectId,
                    sessionId,
                  })
                : undefined,
            );
            return router.replace(
              { pathname: router.pathname, query },
              undefined,
              {
                shallow: true,
              },
            );
          },
        })
      : undefined,
    actions: [
      {
        id: "navigation",
        type: "custom",
        pinned: true,
        render: ({ layout }) =>
          layout === "toolbar" ? (
            <DetailPageNav
              currentId={traceId}
              path={(entry) => {
                const { view, display, projectId, aggregation } = router.query;
                const queryParams = new URLSearchParams({
                  ...(typeof view === "string" ? { view } : {}),
                  ...(typeof display === "string" ? { display } : {}),
                  ...(aggregation === "session" ? { aggregation } : {}),
                });
                const timestamp =
                  entry.params && entry.params.timestamp
                    ? encodeURIComponent(entry.params.timestamp)
                    : undefined;

                if (timestamp) {
                  queryParams.set("timestamp", timestamp);
                }

                const finalQueryString = queryParams.size
                  ? `?${queryParams.toString()}`
                  : "";

                return `/project/${projectId as string}/traces/${entry.id}${finalQueryString}`;
              }}
              listKey="traces"
              compact
            />
          ) : null,
      },
    ],
  } satisfies NonNullable<
    React.ComponentProps<typeof TraceDetailBody>["header"]
  >["headerProps"];

  return (
    <Page
      headerProps={{
        title: headerProps.title,
        hideTitleRow: true,
        breadcrumb: [
          { name: "Traces", href: `/project/${routeProjectId}/traces` },
        ],
        showSidebarTrigger: !showPublicIndicators,
        leadingControl,
        breadcrumbBadges: sharedBadge,
      }}
    >
      <div className="flex max-h-full min-h-0 flex-1 overflow-hidden">
        <TraceDetailActions
          isPlaceholderData={trace.isPlaceholderData}
          trace={trace.data}
          traceContext={traceContext}
          timestamp={timestamp}
          deleteRedirectUrl={`/project/${router.query.projectId as string}/traces`}
        >
          {(traceActions) => (
            <TraceDetailBody
              trace={trace.data}
              context={traceContext}
              truncatedAtObservations={trace.truncatedAtObservations}
              isPlaceholderData={trace.isPlaceholderData}
              header={{
                variant: "page",
                headerProps: {
                  ...headerProps,
                  actions: [...headerProps.actions, ...traceActions],
                },
              }}
            />
          )}
        </TraceDetailActions>
      </div>
    </Page>
  );
}
