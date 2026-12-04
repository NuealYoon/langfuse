import Header from "@/src/components/layouts/header";
import { ConnectedScoreConfigsTable } from "@/src/features/score-configs/ScoreConfigsTable/ConnectedScoreConfigsTable";

export function ScoreConfigSettings({ projectId }: { projectId: string }) {
  return (
    <div id="score-configs">
      <Header title="점수 설정" />
      <p className="mb-2 text-sm">
        점수 설정은 프로젝트의{" "}
        <a
          href="https://langfuse.com/docs/evaluation/evaluation-methods/annotation"
          className="underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          사람 평가
        </a>
        와 API/SDK에서 쓸 수 있는 점수를 정합니다. 자료 종류는 만든 뒤에 바꿀 수
        없습니다. 이름, 설명, 범위, 분류는 고칠 수 있습니다. 고치면 이 설정을
        쓰는 모든 곳의 다음 점수에 적용됩니다.
      </p>
      <ConnectedScoreConfigsTable projectId={projectId} />
    </div>
  );
}
