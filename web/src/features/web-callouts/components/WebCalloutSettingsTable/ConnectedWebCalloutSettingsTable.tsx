import { useMemo } from "react";

import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";
import { type AsyncTableData } from "@/src/components/design-system/table/Table";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { api } from "@/src/utils/api";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";
import {
  WebCalloutSettingsTable,
  type WebCalloutEndpoint,
} from "./WebCalloutSettingsTable";

export function ConnectedWebCalloutSettingsTable({
  projectId,
  onCreate,
  onEdit,
}: {
  projectId: string;
  onCreate: () => void;
  onEdit: (endpoint: WebCalloutEndpoint) => void;
}) {
  const utils = api.useUtils();
  const endpoints = api.webCallouts.all.useQuery({ projectId });
  const deleteMutation = api.webCallouts.delete.useMutation({
    onSuccess: async () => {
      await utils.webCallouts.invalidate();
      showSuccessToast({
        operation: "web_callout_endpoint.delete",
        title: "외부 호출 엔드포인트를 지웠습니다",
        description: "이 프로젝트에서 엔드포인트를 뺐습니다.",
      });
    },
    onError: (error) => {
      showErrorToast(
        "외부 호출 엔드포인트를 지우지 못했습니다",
        error.message,
        classifyTrpcToastError(error, "web_callout_endpoint.delete"),
      );
    },
  });

  const data = useMemo<AsyncTableData<WebCalloutEndpoint[]>>(() => {
    if (endpoints.isLoading) return { status: "loading" };
    if (endpoints.isError) {
      return {
        status: "error",
        error: "외부 호출 엔드포인트를 불러오지 못했습니다. 다시 시도하세요.",
      };
    }
    return { status: "success", data: endpoints.data ?? [] };
  }, [endpoints.data, endpoints.isError, endpoints.isLoading]);

  const disabledReason = useMemo(() => {
    if (endpoints.isLoading) {
      return "외부 호출 엔드포인트 설정을 불러오는 중…";
    }
    if (endpoints.isError) {
      return "외부 호출 엔드포인트 설정을 불러오지 못했습니다.";
    }
    if (endpoints.data?.length) {
      return "지금은 프로젝트마다 외부 호출을 하나만 만들 수 있습니다.";
    }
    return undefined;
  }, [endpoints.data, endpoints.isError, endpoints.isLoading]);

  return (
    <ConfirmationDialogController<WebCalloutEndpoint>
      title="외부 호출 엔드포인트 지우기"
      text="설정한 엔드포인트를 지우고 외부 호출을 숨깁니다."
      confirmLabel="엔드포인트 지우기"
      variant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={(endpoint) =>
        deleteMutation.mutateAsync({ projectId, id: endpoint.id })
      }
    >
      {({ openDialog }) => (
        <WebCalloutSettingsTable
          data={data}
          noResultsMessage="외부 호출 엔드포인트가 없습니다."
          createAction={{ disabledReason, onClick: onCreate }}
          onEdit={onEdit}
          onDelete={openDialog}
        />
      )}
    </ConfirmationDialogController>
  );
}
