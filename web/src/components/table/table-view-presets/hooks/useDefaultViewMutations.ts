import { api } from "@/src/utils/api";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { type DefaultViewScope } from "@langfuse/shared/src/server";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";

interface UseDefaultViewMutationsProps {
  tableName: string;
  projectId: string;
}

export function useDefaultViewMutations({
  tableName,
  projectId,
}: UseDefaultViewMutationsProps) {
  const utils = api.useUtils();

  const setAsDefault = api.TableViewPresets.setAsDefault.useMutation({
    onSuccess: (_, variables) => {
      utils.TableViewPresets.getDefault.invalidate({
        projectId,
        viewName: tableName,
      });
      utils.TableViewPresets.getDefaultAssignments.invalidate({
        projectId,
        viewName: tableName,
      });
      const scopeLabel = variables.scope === "user" ? "내" : "프로젝트";
      showSuccessToast({
        operation: "saved_view.default_set",
        title: "기본 보기를 정했습니다",
        description: `${scopeLabel} 기본 보기로 정했습니다`,
      });
    },
    onError: (error) => {
      showErrorToast(
        "기본 보기를 정하지 못했습니다",
        error.message,
        classifyTrpcToastError(error, "saved_view.default_set"),
      );
    },
  });

  const clearDefault = api.TableViewPresets.clearDefault.useMutation({
    onSuccess: (_, variables) => {
      utils.TableViewPresets.getDefault.invalidate({
        projectId,
        viewName: tableName,
      });
      utils.TableViewPresets.getDefaultAssignments.invalidate({
        projectId,
        viewName: tableName,
      });
      const scopeLabel = variables.scope === "user" ? "내" : "프로젝트";
      showSuccessToast({
        operation: "saved_view.default_clear",
        title: "기본 보기를 지웠습니다",
        description: `${scopeLabel} 기본 보기를 지웠습니다`,
      });
    },
    onError: (error) => {
      showErrorToast(
        "기본 보기를 지우지 못했습니다",
        error.message,
        classifyTrpcToastError(error, "saved_view.default_clear"),
      );
    },
  });

  const setViewAsDefault = (viewId: string, scope: DefaultViewScope) => {
    setAsDefault.mutate({
      projectId,
      viewId,
      viewName: tableName,
      scope,
    });
  };

  const clearViewDefault = (scope: DefaultViewScope) => {
    clearDefault.mutate({
      projectId,
      viewName: tableName,
      scope,
    });
  };

  return {
    setViewAsDefault,
    clearViewDefault,
    isSettingDefault: setAsDefault.isPending,
  };
}
