import { type UseFormReturn } from "react-hook-form";

import { type PagerDutyRegion } from "@langfuse/shared/pagerduty";
import { Form } from "@/src/components/design-system/Form/Form";
import { PasswordInput } from "@/src/components/design-system/PasswordInput/PasswordInput";
import { SelectInput } from "@/src/components/design-system/SelectInput/SelectInput";
import { PagerDutyTestEventButtons } from "./PagerDutyTestEventButtons";

const regionOptions: { value: PagerDutyRegion; label: string }[] = [
  { value: "US", label: "미국(events.pagerduty.com)" },
  { value: "EU", label: "유럽(events.eu.pagerduty.com)" },
];

/** PagerDutyActionForm collects the routing key and region an automation sends to and can send them a test event. */
export function PagerDutyActionForm({
  form,
  disabled,
  projectId,
  actionId,
}: {
  form: UseFormReturn<PagerDutyFormValues>;
  disabled: boolean;
  projectId: string;
  actionId?: string;
}) {
  const displayRoutingKey = form.watch("pagerDuty.displayRoutingKey");
  const routingKey = form.watch("pagerDuty.routingKey");
  const region = form.watch("pagerDuty.region");

  return (
    <div className="space-y-4">
      <Form.Field
        control={form.control}
        name="pagerDuty.routingKey"
        label="라우팅 키"
        description={routingKeyDescription(displayRoutingKey)}
      >
        {(field) => (
          <div className="max-w-md">
            <PasswordInput
              id={field.id}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              disabled={disabled}
              placeholder={displayRoutingKey ?? "32자"}
              aria-describedby={field.inputDescribedById}
              aria-invalid={!!field.error}
              error={!!field.error}
            />
          </div>
        )}
      </Form.Field>
      <Form.Field
        control={form.control}
        name="pagerDuty.region"
        label="리전"
        description="PagerDuty 계정의 서비스 리전입니다."
      >
        {(field) => (
          <div className="max-w-md">
            <SelectInput<PagerDutyRegion>
              id={field.id}
              value={field.value}
              onValueChange={field.onChange}
              disabled={disabled}
              options={regionOptions}
              placeholder="리전 고르기"
              aria-describedby={field.inputDescribedById}
            />
          </div>
        )}
      </Form.Field>
      <PagerDutyTestEventButtons
        projectId={projectId}
        region={region}
        routingKey={routingKey.trim() || undefined}
        actionId={storedKeyActionId(actionId, displayRoutingKey)}
        disabled={disabled}
      />
    </div>
  );
}

/** routingKeyDescription explains where the key comes from, and that an empty field keeps the stored key. */
function routingKeyDescription(displayRoutingKey: string | undefined): string {
  const source =
    "PagerDuty 서비스의 Events API v2 연동 키나 Event Orchestration 라우팅 키입니다. 모니터 알림과 프로젝트 알림은 인시던트를 만들고, 모니터가 회복되면 그 인시던트를 해결합니다. Prompt 변경은 변경 이벤트로 보내며 아무도 호출하지 않습니다.";
  if (!displayRoutingKey) return source;
  return `${source} 비워 두면 ${displayRoutingKey}을(를) 그대로 씁니다.`;
}

/** storedKeyActionId is the action whose stored key a test event may use, if it has one. */
function storedKeyActionId(
  actionId: string | undefined,
  displayRoutingKey: string | undefined,
): string | undefined {
  if (!displayRoutingKey) return undefined;
  return actionId;
}

/** PagerDutyFormValues is the PagerDuty part of the automation form. */
type PagerDutyFormValues = {
  pagerDuty: {
    routingKey: string;
    displayRoutingKey?: string;
    region: PagerDutyRegion;
  };
};
