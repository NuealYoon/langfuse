// Redirect helper for /trace/[traceId] URLs
// Looks up the projectId for a trace and redirects to /project/[projectId]/traces/[traceId]
// which displays the current trace view

import { ErrorPage } from "@/src/components/error-page";
import { useRouter } from "next/router";

const TraceRedirectPage = ({
  notFound,
  duplicatesFound,
}: {
  notFound?: boolean;
  duplicatesFound?: boolean;
}) => {
  const router = useRouter();
  if (router.isFallback) {
    return <div className="p-3">불러오는 중...</div>;
  }

  if (notFound) {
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
  }

  if (duplicatesFound) {
    return (
      <ErrorPage
        title="Trace가 없습니다"
        message="URL 형식이 바뀌었으니 SDK를 올리세요."
      />
    );
  }

  return <div>옮겨 가는 중...</div>;
};

export default TraceRedirectPage;
