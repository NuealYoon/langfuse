import { useState } from "react";
import { Plus } from "@langfuse/icons";
import { useRouter } from "next/router";
import Page from "@/src/components/layouts/Page";
import { Button } from "@/src/components/ui/button";
import { SupportOrUpgradePage } from "@/src/ee/features/billing/components/SupportOrUpgradePage";
import { CreateRuleDialog } from "@/src/features/evals/v2/components/Rules/CreateRuleDialog/CreateRuleDialog";
import { RulesTable } from "@/src/features/evals/v2/components/Rules/RulesTable/RulesTable";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import {
  EVALS_V2_TABS,
  getEvalsV2Tabs,
} from "@/src/features/navigation/utils/evals-v2-tabs";
import { V4MigrationUpdateRequiredBadge } from "@/src/features/v4-migration/V4MigrationDelayBadge";

export function RulesPage() {
  const router = useRouter();
  const projectId = router.query.projectId as string;
  const [createOpen, setCreateOpen] = useState(false);
  const hasReadAccess = useHasProjectAccess({
    projectId,
    scope: "evaluationRule:read",
  });
  const hasWriteAccess = useHasProjectAccess({
    projectId,
    scope: "evaluationRule:CUD",
  });

  if (!hasReadAccess) return <SupportOrUpgradePage />;

  return (
    <Page
      headerProps={{
        title: "규칙",
        titleBadges: <V4MigrationUpdateRequiredBadge />,
        help: {
          description:
            "규칙은 들어오는 Observation 중 어디에 평가자를 실행할지 정합니다.",
        },
        actionButtonsRight: (
          <Button
            disabled={!hasWriteAccess}
            onClick={() => setCreateOpen(true)}
          >
            <Plus size="base" color="default" __rawClassName="mr-2" /> 새 규칙
          </Button>
        ),
        tabsProps: {
          tabs: getEvalsV2Tabs(projectId),
          activeTab: EVALS_V2_TABS.RULES,
        },
      }}
    >
      <RulesTable projectId={projectId} hasWriteAccess={hasWriteAccess} />
      {createOpen ? (
        <CreateRuleDialog
          projectId={projectId}
          open
          onOpenChange={setCreateOpen}
          successNotification="toast"
        />
      ) : null}
    </Page>
  );
}
