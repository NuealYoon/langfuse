import { Switch } from "@/src/components/design-system/Switch/Switch";
import { Tooltip } from "@/src/components/design-system/Tooltip/Tooltip";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { api, type RouterOutputs } from "@/src/utils/api";
import { trpcErrorToast } from "@/src/utils/trpcErrorToast";
import { isLegacyEvalTarget } from "@/src/features/evals/utils/typeHelpers";

type Rule = RouterOutputs["evalsV2"]["rules"]["list"]["rules"][number];

export function RuleActiveSwitchCell({
  rule,
  projectId,
  hasWriteAccess,
}: {
  rule: Rule;
  projectId: string;
  hasWriteAccess: boolean;
}) {
  const capture = usePostHogClientCapture();
  const utils = api.useUtils();
  const setEnabled = api.evalsV2.rules.setEnabled.useMutation({
    onError: (error) => trpcErrorToast(error, "evaluator_rule.status_update"),
    onSuccess: async (_result, variables) => {
      capture("evaluation_rules:status_change", {
        isEnabled: variables.enabled,
        ruleCount: 1,
      });
      await utils.evalsV2.rules.list.invalidate({ projectId });
    },
  });
  const onStatusChange = async (enabled: boolean) => {
    await setEnabled.mutateAsync({
      projectId,
      ruleId: rule.id,
      enabled,
    });
  };
  const isLegacy = isLegacyEvalTarget(rule.targetObject);
  const legacyDisabledReason =
    isLegacy && !rule.enabled
      ? "Trace · 데이터셋 단위 평가가 없어질 예정이라 옛 규칙은 다시 켤 수 없습니다. Observation 규칙을 새로 만드세요."
      : null;

  const switchControl = (
    <Switch
      color="green"
      checked={rule.enabled}
      disabled={
        !hasWriteAccess || Boolean(legacyDisabledReason) || setEnabled.isPending
      }
      aria-label={`${rule.name} ${rule.enabled ? "끄기" : "켜기"}`}
      onCheckedChange={(enabled) => {
        if (!hasWriteAccess) return;
        onStatusChange(enabled).catch(() => undefined);
      }}
    />
  );

  return (
    <div onClick={(event) => event.stopPropagation()}>
      {legacyDisabledReason ? (
        <Tooltip label={legacyDisabledReason} hoverableContent={false}>
          {({ getTriggerProps }) => (
            <span
              {...getTriggerProps()}
              className="inline-flex cursor-not-allowed [&>button]:pointer-events-none"
            >
              {switchControl}
            </span>
          )}
        </Tooltip>
      ) : (
        switchControl
      )}
    </div>
  );
}
