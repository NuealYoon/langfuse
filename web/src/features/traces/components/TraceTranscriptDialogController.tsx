import { type ComponentProps } from "react";

import { Alert } from "@/src/components/design-system/Alert/Alert";
import { JSONView } from "@/src/components/ui/CodeJsonViewer";
import {
  InternalTranscriptDialogController,
  type TranscriptSource,
} from "@/src/features/traces/components/InternalTranscriptDialogController";
import { api } from "@/src/utils/api";

export function TraceTranscriptDialogController(
  props: Omit<
    ComponentProps<typeof InternalTranscriptDialogController>,
    "title" | "renderInspector"
  >,
) {
  return (
    <InternalTranscriptDialogController
      {...props}
      title="Trace 대화 기록"
      renderInspector={(source) => <TraceTranscriptInspector {...source} />}
    />
  );
}

function TraceTranscriptInspector(source: TranscriptSource) {
  const query = api.events.transcriptByTraceId.useQuery({
    ...source,
    context: "other",
  });

  if (query.error) {
    return (
      <Alert variant="destructive" size="sm">
        <Alert.Description>
          <p className="break-words">{query.error.message}</p>
        </Alert.Description>
      </Alert>
    );
  }
  if (!query.data) return <p className="text-xs">대화 기록을 불러오는 중…</p>;

  return (
    <>
      {query.data.cutoff && (
        <Alert variant="warning" size="sm">
          <Alert.Description>
            Trace가 Observation 한도를 넘어 대화 기록이 다 나오지 않았습니다.
          </Alert.Description>
        </Alert>
      )}
      {query.data.transcript ? (
        <JSONView
          title="대화 기록"
          json={query.data.transcript}
          preserveStrings
        />
      ) : (
        <p className="text-muted-foreground text-xs">
          이 Trace에는 대화 기록이 없습니다.
        </p>
      )}
    </>
  );
}
