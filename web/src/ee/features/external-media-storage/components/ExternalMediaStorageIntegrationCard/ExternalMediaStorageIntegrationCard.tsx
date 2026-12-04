import Link from "next/link";

import { ActionButton } from "@/src/components/ActionButton";
import { type Status } from "@/src/components/ui/StatusBadge/StatusBadge";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { IntegrationCardHeader } from "@/src/features/projects/components/IntegrationCardHeader/IntegrationCardHeader";

export type ExternalMediaStorageIntegrationCardProps = {
  projectId: string;
  /** Whether the user may manage integrations (`integrations:CRUD`). */
  hasAccess: boolean;
  /** Whether the organization passes the external media storage gate. */
  hasEntitlement: boolean;
  isLoading: boolean;
  status: Status | undefined;
};

export function ExternalMediaStorageIntegrationCard({
  projectId,
  hasAccess,
  hasEntitlement,
  isLoading,
  status,
}: ExternalMediaStorageIntegrationCardProps) {
  return (
    <Card className="p-3">
      <IntegrationCardHeader
        status={status}
        isLoading={isLoading}
        hasAccess={hasAccess}
      >
        <span className="font-bold">외부 미디어 저장소</span>
      </IntegrationCardHeader>
      <p className="text-primary mb-4 text-sm">
        s3:// URI로 가리킨 미디어를 내 Amazon S3 버킷이나 S3 호환 버킷에서
        불러옵니다.
      </p>
      <div className="flex items-center gap-2">
        <ActionButton
          variant="secondary"
          hasAccess={hasAccess}
          hasEntitlement={hasEntitlement}
          href={`/project/${projectId}/settings/integrations/external-media-storage`}
        >
          설정하기
        </ActionButton>
        <Button asChild variant="ghost">
          <Link
            href="https://langfuse.com/docs/observability/features/multi-modality#external-s3-media"
            target="_blank"
          >
            연동 문서 ↗
          </Link>
        </Button>
      </div>
    </Card>
  );
}
