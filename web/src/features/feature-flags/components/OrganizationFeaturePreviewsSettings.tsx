/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { useState } from "react";
import { useSession } from "next-auth/react";

import Header from "@/src/components/layouts/header";
import { Switch } from "@/src/components/design-system/Switch/Switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/src/components/ui/alert-dialog";
import { Alert } from "@/src/components/design-system/Alert/Alert";
import { Card } from "@/src/components/ui/card";
import {
  featurePreviewFlags,
  featurePreviewLabels,
  defaultOnFeaturePreviewFlags,
  type FeaturePreviewFlag,
} from "@/src/features/feature-flags/available-flags";
import { OrganizationFeaturePreviewIntro } from "./OrganizationFeaturePreviewIntro";
import { PersonalEnablementWarning } from "./PersonalEnablementWarning";
import { canOpenPersonalFeaturePreviews } from "@/src/features/feature-previews/canOpenPersonalFeaturePreviews";
import { ControlledFeaturePreviewModal } from "@/src/features/feature-previews/components/ControlledFeaturePreviewModal";
import { useLangfuseCloudRegion } from "@/src/features/organizations/hooks";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { api } from "@/src/utils/api";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";

type ProposedChange = {
  flag: FeaturePreviewFlag;
  enabled: boolean;
};

export function OrganizationFeaturePreviewsSettings({
  orgId,
}: {
  orgId: string;
}) {
  const [proposedChange, setProposedChange] = useState<ProposedChange | null>(
    null,
  );
  const [personalPreviewsOpen, setPersonalPreviewsOpen] = useState(false);
  const session = useSession();
  const { isLangfuseCloud } = useLangfuseCloudRegion();
  const capture = usePostHogClientCapture();
  const canOpenPersonalPreviews = canOpenPersonalFeaturePreviews({
    session: session.data,
    isLangfuseCloud,
  });
  const openPersonalPreviews = (source: "description" | "preview_row") => {
    capture("organization_settings:personal_feature_previews_opened", {
      source,
    });
    setPersonalPreviewsOpen(true);
  };
  const handleOpenFromDescription = () => {
    openPersonalPreviews("description");
  };
  const handleOpenFromPreviewRow = () => {
    openPersonalPreviews("preview_row");
  };
  const utils = api.useUtils();
  const defaultsQuery = api.organizations.getFeatureFlagOrgDefaults.useQuery({
    orgId,
  });
  const updateDefault = api.organizations.setFeatureFlagOrgDefault.useMutation({
    onSuccess: async (_result, variables) => {
      capture("organization_settings:feature_flag_default_toggled", {
        feature: variables.flag,
        isEnabled: variables.enabled,
      });
      setProposedChange(null);
      await Promise.all([
        utils.organizations.getFeatureFlagOrgDefaults.invalidate({ orgId }),
        utils.members.allFromOrg.invalidate(),
        session.update(),
      ]);
      showSuccessToast({
        operation: "organization_feature_preview.update",
        title: "미리 써 보기의 기본값을 고쳤습니다",
        description: `이 조직에서 「${featurePreviewLabels[variables.flag]}」을(를) ${variables.enabled ? "켰습니다" : "껐습니다"}.`,
      });
    },
    onError: (error) => {
      setProposedChange(null);
      showErrorToast(
        "미리 써 보기를 고치지 못했습니다",
        error.message,
        classifyTrpcToastError(error, "organization_feature_preview.update"),
      );
    },
  });

  if (defaultsQuery.isError) {
    return (
      <Alert variant="destructive">
        <Alert.Title>미리 써 보기를 쓸 수 없습니다</Alert.Title>
        <Alert.Description>{defaultsQuery.error.message}</Alert.Description>
      </Alert>
    );
  }

  const selectedDefaults = new Set(defaultsQuery.data?.defaults ?? []);
  const memberCount = defaultsQuery.data?.memberCount ?? 0;
  const experimentalFeaturesEnabled =
    session.data?.environment.enableExperimentalFeatures === true;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Header title="미리 써 보기" />
        <OrganizationFeaturePreviewIntro
          canOpenPersonalPreviews={canOpenPersonalPreviews}
          onOpenPersonalPreviews={handleOpenFromDescription}
        />
      </div>

      {experimentalFeaturesEnabled ? (
        <Alert>
          <Alert.Title>서버 전체에 시험 기능이 켜져 있습니다</Alert.Title>
          <Alert.Description>
            환경 변수 LANGFUSE_ENABLE_EXPERIMENTAL_FEATURES=true 때문에 이
            화면의 모든 미리 써 보기가 켜져 있습니다. 사용자가 따로 꺼도 꺼지지
            않습니다.
          </Alert.Description>
        </Alert>
      ) : null}

      <div className="flex flex-col gap-3">
        {featurePreviewFlags.map((flag) => {
          const selected = selectedDefaults.has(flag);
          const enabledForAdmin =
            session.data?.user?.featureFlags[flag] === true;
          const requiresPersonalEnablement = !selected && !enabledForAdmin;
          return (
            <Card
              key={flag}
              className="flex items-start justify-between gap-6 p-4"
            >
              <div className="flex min-w-0 flex-col gap-1">
                <h3 className="font-bold">{featurePreviewLabels[flag]}</h3>
                {defaultOnFeaturePreviewFlags.some(
                  (defaultFlag) => defaultFlag === flag,
                ) ? (
                  <p className="text-muted-foreground text-xs">
                    이벤트 기반 화면에서는 처음부터 켜져 있습니다. 끄면 이
                    조직에서 쓰지 않습니다.
                  </p>
                ) : null}
                {requiresPersonalEnablement ? (
                  <PersonalEnablementWarning
                    canOpenPersonalPreviews={canOpenPersonalPreviews}
                    onOpenPersonalPreviews={handleOpenFromPreviewRow}
                  />
                ) : null}
              </div>
              <Switch
                aria-label={`${featurePreviewLabels[flag]}의 조직 기본값 켜고 끄기`}
                checked={experimentalFeaturesEnabled || selected}
                disabled={
                  experimentalFeaturesEnabled ||
                  defaultsQuery.isPending ||
                  updateDefault.isPending ||
                  requiresPersonalEnablement
                }
                onCheckedChange={(enabled) =>
                  setProposedChange({ flag, enabled })
                }
              />
            </Card>
          );
        })}
      </div>

      <p className="text-muted-foreground text-xs">
        기본값은 이 조직에만 적용됩니다. 개인이 끈 설정은 사용자별 미리 써
        보기에 적용됩니다.
      </p>

      <AlertDialog
        open={proposedChange !== null}
        onOpenChange={(open) => {
          if (!open && !updateDefault.isPending) setProposedChange(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              미리 써 보기를 {proposedChange?.enabled ? "켤까요?" : "끌까요?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              지금 구성원 최대 {memberCount}명에게{" "}
              {proposedChange
                ? `「${featurePreviewLabels[proposedChange.flag]}」`
                : "이 미리 써 보기"}
              을(를) {proposedChange?.enabled ? "켭니다" : "끕니다"}. 조직에서
              켠 기본값은 새 구성원에게도 적용됩니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {proposedChange?.enabled ? (
            <Alert>
              <Alert.Title>나에게는 이미 켜져 있습니다</Alert.Title>
              <Alert.Description>
                내 미리 써 보기 설정에서 이미 켜져 있습니다. 조직에 켜기 전에
                충분히 써 보았는지 확인하세요.
              </Alert.Description>
            </Alert>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={updateDefault.isPending}>
              취소
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={updateDefault.isPending || proposedChange === null}
              onClick={() => {
                if (!proposedChange) return;
                updateDefault.mutate({ orgId, ...proposedChange });
              }}
            >
              확인
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {canOpenPersonalPreviews ? (
        <ControlledFeaturePreviewModal
          open={personalPreviewsOpen}
          onOpenChange={setPersonalPreviewsOpen}
        />
      ) : null}
    </div>
  );
}
