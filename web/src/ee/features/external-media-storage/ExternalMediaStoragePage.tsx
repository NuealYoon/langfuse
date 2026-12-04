import Link from "next/link";
import { useRouter } from "next/router";

import ContainerPage from "@/src/components/layouts/ContainerPage";
import Header from "@/src/components/layouts/header";
import { Button as DesignSystemButton } from "@/src/components/design-system/Button/Button";
import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";
import { DialogController } from "@/src/components/design-system/DialogController/DialogController";
import { Tooltip } from "@/src/components/design-system/Tooltip/Tooltip";
import { Button } from "@/src/components/ui/button";
import { StatusBadge } from "@/src/components/ui/StatusBadge/StatusBadge";
import { Card } from "@/src/components/ui/card";
import { IntegrationSettingsSkeleton } from "@/src/features/analytics-integrations/components/IntegrationSettingsSkeleton";
import { ExternalMediaStorageForm } from "@/src/ee/features/external-media-storage/components/ExternalMediaStorageForm/ExternalMediaStorageForm";
import { TestMediaObjectDialog } from "@/src/ee/features/external-media-storage/components/TestMediaObjectDialog/TestMediaObjectDialog";
import { testSignedMediaUrlCors } from "@/src/ee/features/external-media-storage/fns/testSignedMediaUrlCors";
import { type ExternalMediaStorageFormValues } from "@/src/ee/features/external-media-storage/types";
import { useExternalMediaStorage } from "@/src/ee/features/external-media-storage/useExternalMediaStorage";
import { useExternalMediaStorageExternalId } from "@/src/ee/features/external-media-storage/useExternalMediaStorageExternalId";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { api } from "@/src/utils/api";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";

const EXTERNAL_MEDIA_STORAGE_FORM_ID = "external-media-storage-form";

const defaultValues: ExternalMediaStorageFormValues = {
  type: "S3",
  authType: "ACCESS_KEYS",
  bucketName: "",
  endpoint: null,
  region: "us-east-1",
  accessKeyId: "",
  secretAccessKey: "",
  roleArn: "",
  prefix: "",
  forcePathStyle: false,
};

export default function ExternalMediaStoragePage() {
  const router = useRouter();
  const projectId = router.query.projectId as string;
  const {
    hasAccess,
    featureAvailability,
    isFeatureEnabled,
    query: configuration,
    status,
  } = useExternalMediaStorage(projectId);
  const utils = api.useUtils();
  const updateMutation = api.externalMediaStorage.update.useMutation({
    onSuccess: async () => {
      // Saving or deleting can replace or remove the external ID.
      await utils.externalMediaStorage.getExternalId.reset({ projectId });
      await utils.externalMediaStorage.invalidate();
      showSuccessToast({
        operation: "external_media_storage.save",
        title: "외부 미디어 저장소를 저장했습니다",
        description: "연동 설정을 저장했습니다.",
      });
    },
    onError: (error) => {
      showErrorToast(
        "외부 미디어 저장소를 저장하지 못했습니다",
        error.message,
        classifyTrpcToastError(error, "external_media_storage.save"),
      );
    },
  });
  const deleteMutation = api.externalMediaStorage.delete.useMutation({
    onSuccess: async () => {
      // Saving or deleting can replace or remove the external ID.
      await utils.externalMediaStorage.getExternalId.reset({ projectId });
      await utils.externalMediaStorage.invalidate();
      showSuccessToast({
        operation: "external_media_storage.delete",
        title: "외부 미디어 저장소를 지웠습니다",
        description: "연동 설정을 지웠습니다.",
      });
    },
    onError: (error) => {
      showErrorToast(
        "외부 미디어 저장소를 지우지 못했습니다",
        error.message,
        classifyTrpcToastError(error, "external_media_storage.delete"),
      );
    },
  });
  const testMutation = api.externalMediaStorage.testObject.useMutation();
  const config = configuration.data?.config;
  const externalId = useExternalMediaStorageExternalId(
    projectId,
    Boolean(config?.hasExternalId),
  );
  const initialValues: ExternalMediaStorageFormValues = config
    ? {
        type: config.type,
        authType: config.authType,
        bucketName: config.bucketName,
        endpoint: config.endpoint,
        region: config.region,
        accessKeyId: config.accessKeyId ?? "",
        secretAccessKey: "",
        roleArn: config.roleArn ?? "",
        prefix: config.prefix ?? "",
        forcePathStyle: config.forcePathStyle,
      }
    : defaultValues;

  const renderTestAction = () => {
    if (config) {
      return (
        <DialogController
          renderDialog={() => (
            <TestMediaObjectDialog
              isPending={testMutation.isPending}
              onTest={async (uri) => {
                let failureOrigin: "trpc" | "network" = "trpc";
                try {
                  const result = await testMutation.mutateAsync({
                    projectId,
                    uri,
                  });
                  failureOrigin = "network";
                  await testSignedMediaUrlCors(result.signedUrl);
                  return result.signedUrl;
                } catch (error) {
                  showErrorToast(
                    "외부 미디어 시험에 실패했습니다",
                    error instanceof Error
                      ? error.message
                      : "미디어를 불러오지 못했습니다.",
                    failureOrigin === "trpc"
                      ? classifyTrpcToastError(
                          error,
                          "external_media_storage.test",
                        )
                      : {
                          operation: "external_media_storage.test",
                          errorOrigin: "network",
                          errorCategory: "transient",
                        },
                  );
                  return null;
                }
              }}
            />
          )}
        >
          {({ openDialog }) => (
            <DesignSystemButton
              text="시험"
              variant="secondary"
              onClick={openDialog}
            />
          )}
        </DialogController>
      );
    }

    if (!config) {
      return (
        <Tooltip label="시험하려면 먼저 연동을 저장하세요.">
          {({ getTriggerProps }) => (
            <span {...getTriggerProps()}>
              <DesignSystemButton text="시험" variant="secondary" disabled />
            </span>
          )}
        </Tooltip>
      );
    }

    return null;
  };

  return (
    <ContainerPage
      headerProps={{
        title: "외부 미디어 저장소",
        breadcrumb: [{ name: "설정", href: `/project/${projectId}/settings` }],
        actionButtonsLeft: status && <StatusBadge type={status} />,
        actionButtonsRight: (
          <Button asChild variant="secondary">
            <Link
              href="https://langfuse.com/docs/observability/features/multi-modality#external-s3-media"
              target="_blank"
            >
              연동 문서 ↗
            </Link>
          </Button>
        ),
      }}
    >
      <p className="text-primary mb-4 text-sm">
        s3:// URI로 가리킨 미디어를 내 Amazon S3 버킷이나 S3 호환 버킷에서
        불러옵니다.
      </p>
      {(() => {
        if (featureAvailability.isPending) {
          return <IntegrationSettingsSkeleton />;
        }

        if (!isFeatureEnabled) {
          return (
            <p className="text-sm">
              외부 미디어 저장소는 Enterprise 기능입니다. s3://로 가리킨
              미디어를 내 버킷에서 불러오려면 요금제를 올리세요.
            </p>
          );
        }

        if (!hasAccess) {
          return (
            <p className="text-sm">
              지금 역할로는 이 설정을 볼 수 없습니다. 프로젝트 관리자나
              소유자에게 문의하세요.
            </p>
          );
        }

        return (
          <>
            <Header title="설정" />
            {configuration.isLoading || !configuration.data ? (
              <Card className="p-3">
                <IntegrationSettingsSkeleton />
              </Card>
            ) : (
              <ExternalMediaStorageForm
                key={config?.updatedAt?.toString() ?? "new"}
                formId={EXTERNAL_MEDIA_STORAGE_FORM_ID}
                initialValues={initialValues}
                secretAccessKeyDisplay={config?.secretAccessKeyDisplay}
                crossAccountRoleArn={configuration.data.crossAccountRoleArn}
                roleAuthRequiresUpgrade={
                  configuration.data.roleAuthRequiresUpgrade
                }
                externalId={externalId}
                onSubmit={(values) =>
                  updateMutation.mutate({ projectId, ...values })
                }
                renderActions={({ isDirty }) => (
                  <>
                    {renderTestAction()}
                    {config ? (
                      <ConfirmationDialogController
                        title="외부 미디어 저장소를 지울까요?"
                        text="이 버킷의 미디어를 더는 Langfuse에서 불러오지 않습니다."
                        confirmLabel="지우기"
                        variant="destructive"
                        loading={deleteMutation.isPending}
                        onConfirm={() =>
                          deleteMutation.mutateAsync({ projectId })
                        }
                      >
                        {({ openDialog }) => (
                          <DesignSystemButton
                            text="지우기"
                            variant="destructive"
                            onClick={openDialog}
                          />
                        )}
                      </ConfirmationDialogController>
                    ) : null}
                    {!isDirty ? (
                      <Tooltip label="바꾼 내용이 있어야 저장할 수 있습니다.">
                        {({ getTriggerProps }) => (
                          <span {...getTriggerProps()}>
                            <DesignSystemButton
                              text="저장"
                              form={EXTERNAL_MEDIA_STORAGE_FORM_ID}
                              type="submit"
                              disabled
                            />
                          </span>
                        )}
                      </Tooltip>
                    ) : (
                      <DesignSystemButton
                        text="저장"
                        form={EXTERNAL_MEDIA_STORAGE_FORM_ID}
                        type="submit"
                        loading={updateMutation.isPending}
                      />
                    )}
                  </>
                )}
              />
            )}
          </>
        );
      })()}
    </ContainerPage>
  );
}
