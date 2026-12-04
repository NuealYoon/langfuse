import { Button } from "@/src/components/ui/button";
import { api } from "@/src/utils/api";
import { useState } from "react";
import type * as React from "react";
import { PopoverController } from "@/src/components/ui/popover";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { showToast } from "@/src/features/notifications/showToast";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";

type RetryBackgroundMigrationPopoverControllerProps = {
  backgroundMigrationName: string;
  isRetryable: boolean;
  children: React.ComponentProps<typeof PopoverController>["children"];
};

export function RetryBackgroundMigrationPopoverController({
  backgroundMigrationName,
  isRetryable,
  children,
}: RetryBackgroundMigrationPopoverControllerProps) {
  const utils = api.useUtils();
  const [adminApiKey, setAdminApiKey] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const mutRetryBackgroundMigration =
    api.backgroundMigrations.retry.useMutation({
      onSuccess: () => {
        utils.backgroundMigrations.invalidate();
        showSuccessToast({
          operation: "background_migration.retry",
          title: "마이그레이션을 다시 시도합니다",
          description: "",
        });
      },
      onError: (error) => {
        showToast({
          type: "ERROR",
          title: error?.message || "마이그레이션을 다시 시도하지 못했습니다",
          analytics: classifyTrpcToastError(
            error,
            "background_migration.retry",
          ),
        });
      },
      onSettled: () => {
        setIsLoading(false);
      },
    });

  const handleRetry = async (closePopover: () => void) => {
    if (!adminApiKey.trim()) {
      showToast({
        type: "ERROR",
        title: "관리자 API 키를 적으세요",
        analytics: {
          operation: "background_migration.retry",
          errorOrigin: "frontend",
          errorCategory: "user_input",
        },
      });
      return;
    }
    setIsLoading(true);
    try {
      await mutRetryBackgroundMigration.mutateAsync({
        name: backgroundMigrationName,
        adminApiKey: "Bearer " + adminApiKey.trim(),
      });
      closePopover();
      setAdminApiKey("");
    } catch (_e) {
      // Error handled in onError
    }
  };

  return (
    <PopoverController
      align="center"
      contentClassName="w-96"
      disabled={!isRetryable}
      modal={false}
      renderContent={({ closePopover }) => (
        <>
          <h2 className="mb-3 font-bold">백그라운드 마이그레이션 다시 시도</h2>
          <p className="mb-4 text-sm">
            마이그레이션을 다시 시도하도록 예약합니다. worker 컨테이너를 다시
            시작하면 마이그레이션이 시작됩니다.
          </p>

          <div className="mb-4">
            <Label htmlFor="admin-api-key" className="text-sm font-bold">
              관리자 API 키
            </Label>
            <Input
              id="admin-api-key"
              type="password"
              placeholder="관리자 API 키를 적으세요"
              value={adminApiKey}
              onChange={(e) => setAdminApiKey(e.target.value)}
              className="mt-1"
              disabled={isLoading}
              autoComplete="off"
              inputMode="text"
              name="admin-api-key"
            />
            <p className="text-muted-foreground mt-1 text-xs">
              보안을 위해 필요합니다. ADMIN_API_KEY 환경 변수와 같아야 합니다
              {" ("}
              <a
                href="https://langfuse.com/self-hosting/administration/organization-management-api#authentication"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary underline"
              >
                문서
              </a>
              ).
            </p>
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                closePopover();
                setAdminApiKey("");
              }}
              disabled={isLoading}
            >
              취소
            </Button>
            <Button
              type="button"
              variant="default"
              loading={isLoading}
              onClick={() => handleRetry(closePopover)}
              disabled={isLoading}
            >
              다시 시도
            </Button>
          </div>
        </>
      )}
    >
      {children}
    </PopoverController>
  );
}
