import Page from "@/src/components/layouts/Page";
import { EvaluatorSetupLoadingState } from "./EvaluatorSetupLoadingState";

export function EvaluatorSetupLoadingPage({
  mode,
  projectId,
}: {
  mode: "create" | "edit";
  projectId?: string;
}) {
  return (
    <Page
      headerProps={{
        title: mode === "create" ? "새 평가자" : "평가자 설정",
        breadcrumb: projectId
          ? [{ name: "평가자", href: `/project/${projectId}/evals` }]
          : undefined,
      }}
    >
      <EvaluatorSetupLoadingState mode={mode} />
    </Page>
  );
}
