import { type ComponentProps } from "react";

import { Alert } from "@/src/components/design-system/Alert/Alert";
import { Codeblock } from "@/src/components/design-system/Codeblock/Codeblock";
import {
  InternalTranscriptDialogController,
  type TranscriptSource,
} from "@/src/features/traces/components/InternalTranscriptDialogController";
import { useTopicsTranscript } from "@/src/features/traces/hooks/useTopicsTranscript";

export function TopicsTranscriptDialogController(
  props: Omit<
    ComponentProps<typeof InternalTranscriptDialogController>,
    "title" | "renderInspector"
  >,
) {
  return (
    <InternalTranscriptDialogController
      {...props}
      title="주제 분석용 대화 기록"
      renderInspector={(source) => <TopicsTranscriptInspector {...source} />}
    />
  );
}

function TopicsTranscriptInspector(source: TranscriptSource) {
  const query = useTopicsTranscript(source);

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
  if (query.data.tooLarge) {
    return (
      <Alert variant="warning" size="sm">
        <Alert.Description>
          이 Trace는 크기 한도를 넘어 주제 분석에서 다루지 않습니다.
        </Alert.Description>
      </Alert>
    );
  }
  if (query.data.text === null) {
    return (
      <p className="text-muted-foreground text-xs">
        이 Trace에는 주제 분석용 대화 기록이 없습니다.
      </p>
    );
  }

  return (
    <>
      {!query.data.hasContent && (
        <Alert variant="warning" size="sm">
          <Alert.Description>
            대화 기록에 메시지 내용이 없어 주제 분석에서 이 Trace를 건너뜁니다.
          </Alert.Description>
        </Alert>
      )}
      <Codeblock
        label="주제 분석용 대화 기록"
        language={{ value: "text", label: "요약에 넣는 입력" }}
        value={query.data.text}
      />
    </>
  );
}
