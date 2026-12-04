import Page from "@/src/components/layouts/Page";
import { EvalTemplateForm } from "@/src/features/evals/components/EvalTemplateForm";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { useRouter } from "next/router";

export default function NewTemplatesPage() {
  const router = useRouter();
  const projectId = router.query.projectId as string;

  const hasAccess = useHasProjectAccess({
    projectId,
    scope: "evaluator:CUD",
  });

  if (!hasAccess) {
    return <div>이 화면을 볼 권한이 없습니다.</div>;
  }

  return (
    <Page
      withPadding
      scrollable
      headerProps={{
        title: "평가자 직접 만들기",
        breadcrumb: [
          {
            name: "평가자",
            href: `/project/${projectId}/evals/templates`,
          },
        ],
      }}
    >
      <EvalTemplateForm
        projectId={projectId}
        isEditing={true}
        useDialog={false}
      />
    </Page>
  );
}
