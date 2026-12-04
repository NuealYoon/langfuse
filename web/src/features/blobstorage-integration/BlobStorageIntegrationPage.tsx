/* eslint-disable no-nested-ternary */
import Header from "@/src/components/layouts/header";
import ContainerPage from "@/src/components/layouts/ContainerPage";
import { StatusBadge } from "@/src/components/ui/StatusBadge/StatusBadge";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { IntegrationSettingsSkeleton } from "@/src/features/analytics-integrations/components/IntegrationSettingsSkeleton";
import Link from "next/link";
import { useRouter } from "next/router";
import { BlobStorageIntegrationContainer } from "@/src/features/blobstorage-integration/components/BlobStorageIntegrationContainer";
import { useBlobStorageIntegration } from "@/src/features/blobstorage-integration/useBlobStorageIntegration";
import { BlobStorageStatusSection } from "@/src/features/blobstorage-integration/components/BlobStorageStatusSection";

export default function BlobStorageIntegrationPage() {
  const router = useRouter();
  const projectId = router.query.projectId as string;
  const {
    hasAccess,
    hasEntitlement,
    query: state,
    status,
  } = useBlobStorageIntegration(projectId);

  return (
    <ContainerPage
      headerProps={{
        title: "Blob 저장소 연동",
        breadcrumb: [{ name: "설정", href: `/project/${projectId}/settings` }],
        actionButtonsLeft: status && <StatusBadge type={status} />,
        actionButtonsRight: (
          <Button asChild variant="secondary">
            <Link
              href="https://langfuse.com/docs/api-and-data-platform/features/export-to-blob-storage"
              target="_blank"
            >
              연동 문서 ↗
            </Link>
          </Button>
        ),
      }}
    >
      <p className="text-primary mb-4 text-sm">
        Trace 데이터를 Amazon S3, S3 호환 저장소, Azure Blob Storage, Google
        Cloud Storage로 정해진 때마다 내보냅니다. 데이터 분석이나 백업을 위해
        매시간, 매일, 매주 내 저장소로 내보낼 수 있습니다. 「확인」을 누르면
        작은 시험 파일을 올려 설정이 맞는지 보고, 「지금 실행」을 누르면 바로
        내보냅니다.
      </p>
      {!hasEntitlement ? (
        <p className="text-sm">지금 요금제에서는 쓸 수 없는 기능입니다.</p>
      ) : !hasAccess ? (
        <p className="text-sm">
          지금 역할로는 이 설정을 볼 수 없습니다. 프로젝트 관리자나 소유자에게
          문의하세요.
        </p>
      ) : (
        <>
          {state.data?.config && (
            <BlobStorageStatusSection config={state.data.config} />
          )}
          <Header title="설정" className="mt-8" />
          <Card className="p-3">
            {!state.data ? (
              <IntegrationSettingsSkeleton />
            ) : (
              <BlobStorageIntegrationContainer
                config={state.data.config ?? null}
                projectId={projectId}
                writeMode={state.data.writeMode}
                crossAccountRoleArn={state.data.crossAccountRoleArn}
                roleAuthRequiresUpgrade={state.data.roleAuthRequiresUpgrade}
              />
            )}
          </Card>
        </>
      )}
    </ContainerPage>
  );
}
