/* eslint-disable no-nested-ternary */
import { useRouter } from "next/router";
import {
  ArrowUpRight,
  Bell,
  DollarSign,
  Gauge,
  LoaderCircle,
  Plus,
} from "@langfuse/icons";
import { DropdownIndicator } from "@/src/components/design-system/DropdownIndicator/DropdownIndicator";
import type { EvalTemplateType } from "@langfuse/shared";

import { Badge } from "@/src/components/design-system/Badge/Badge";
import { Button } from "@/src/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/src/components/ui/command";
import { PopoverController } from "@/src/components/ui/popover";
import {
  evaluatorAlertsListUrl,
  evaluatorAlertUrl,
} from "@/src/features/evals/v2/fns/evaluators/evaluatorAlertUrl";
import { MonitorSeverityBadge } from "@/src/features/monitors/components/MonitorSeverityBadge";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { renderEvaluatorAlertLastFired } from "@/src/features/evals/v2/fns/evaluators/renderEvaluatorAlertLastFired";
import { renderEvaluatorAlertTriggerCondition } from "@/src/features/evals/v2/fns/evaluators/renderEvaluatorAlertTriggerCondition";
import type { RouterOutputs } from "@/src/utils/api";

type ConnectedAlert =
  RouterOutputs["monitors"]["linkedEvaluatorAlerts"]["data"][number];

type EvaluatorAlertButtonProps = {
  projectId: string;
  connectedAlerts: ConnectedAlert[];
  hasMore?: boolean;
  isLoading?: boolean;
  canRead: boolean;
  canCreate: boolean;
  limitReached?: boolean;
} & (
  | {
      scope: "evaluator";
      evaluatorId: string;
      evaluatorType: EvalTemplateType;
      scoreDataType?: "NUMERIC" | "BOOLEAN" | "CATEGORICAL";
    }
  | { scope: "allEvaluators" }
);

/** Alert picker for one evaluator or aggregate evaluator cost. */
export function EvaluatorAlertButton(props: EvaluatorAlertButtonProps) {
  const {
    projectId,
    connectedAlerts,
    hasMore = false,
    isLoading = false,
    canRead,
    canCreate,
    limitReached = false,
  } = props;
  const router = useRouter();
  const capture = usePostHogClientCapture();
  const createDisabled = !canCreate || limitReached;
  const disabledReason = limitReached
    ? "알림을 더 만들 수 없습니다"
    : "알림을 만들 권한이 없습니다";
  const alertCount = connectedAlerts.length;
  const isAggregateCost = props.scope === "allEvaluators";
  const supportsCostAlert =
    isAggregateCost ||
    (props.scope === "evaluator" && props.evaluatorType === "LLM_AS_JUDGE");
  const scoreAlertUrl = (dataType: "NUMERIC" | "BOOLEAN" | "CATEGORICAL") => {
    if (props.scope !== "evaluator") return "";
    return evaluatorAlertUrl(projectId, {
      type: "score",
      evaluatorId: props.evaluatorId,
      scoreDataType: dataType,
    });
  };
  const costAlertUrl = evaluatorAlertUrl(
    projectId,
    isAggregateCost
      ? { type: "allEvaluatorCost" }
      : { type: "cost", evaluatorId: props.evaluatorId },
  );
  const selectedScoreDataType =
    props.scope === "evaluator" ? props.scoreDataType : undefined;
  const navigate = (href: string, closePopover: () => void) => {
    closePopover();
    router.push(href).catch(() => undefined);
  };
  const openAlertCreation = (
    alertType: "score" | "cost" | "all_evaluator_cost",
    href: string,
    closePopover: () => void,
    dataType?: "NUMERIC" | "BOOLEAN" | "CATEGORICAL",
  ) => {
    capture("evaluators:alert_create_clicked", {
      source: isAggregateCost ? "evaluator_overview" : "evaluator_detail",
      alertType,
      scoreDataType: dataType,
    });
    navigate(href, closePopover);
  };

  return (
    <PopoverController
      align="end"
      contentClassName="w-96 p-0"
      disabled={false}
      modal={false}
      renderContent={({ closePopover }) => (
        <Command defaultValue="__none__">
          <CommandList>
            {canRead && connectedAlerts.length > 0 ? (
              <div className="p-2">
                <p className="text-muted-foreground px-2 py-1.5 text-[10px] font-bold tracking-wider uppercase">
                  연결됨 · {connectedAlerts.length}
                  {hasMore ? "+" : ""}
                </p>
                <div className="space-y-1">
                  {connectedAlerts.map((alert) => (
                    <CommandItem
                      key={alert.id}
                      value={`connected ${alert.name} ${alert.id}`}
                      className="items-start rounded-md px-3 py-2.5"
                      onSelect={() =>
                        navigate(
                          `/project/${projectId}/alerts/${alert.id}`,
                          closePopover,
                        )
                      }
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold" title={alert.name}>
                          {alert.name}
                        </p>
                        <p className="text-muted-foreground mt-0.5 text-xs">
                          {renderEvaluatorAlertTriggerCondition(alert)}
                          <span className="px-1" aria-hidden="true">
                            ·
                          </span>
                          {renderEvaluatorAlertLastFired(alert.alertedAt)}
                        </p>
                      </div>
                      <MonitorSeverityBadge
                        severity={alert.severity}
                        className="ml-auto w-auto shrink-0 px-2 py-0.5 text-[10px]"
                      />
                      <ArrowUpRight size="base" color="muted" />
                    </CommandItem>
                  ))}
                </div>
                {hasMore ? (
                  <CommandItem
                    value="see all alerts"
                    className="mt-1"
                    onSelect={() =>
                      navigate(
                        evaluatorAlertsListUrl(
                          projectId,
                          props.scope === "evaluator"
                            ? props.evaluatorId
                            : undefined,
                        ),
                        closePopover,
                      )
                    }
                  >
                    <span>알림 모두 보기</span>
                    <ArrowUpRight
                      size="base"
                      color="muted"
                      __rawClassName="ml-auto"
                    />
                  </CommandItem>
                ) : null}
              </div>
            ) : (
              <div className="px-4 py-3">
                <p className="text-sm font-bold">
                  {isAggregateCost
                    ? "평가자 비용 알림이 없습니다"
                    : "이 평가자의 알림이 없습니다"}
                </p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  {isAggregateCost
                    ? "평가자 비용이 기준값을 넘으면 알려 줍니다."
                    : supportsCostAlert
                      ? "이 평가자의 점수나 비용이 기준값을 넘으면 알려 줍니다."
                      : "이 평가자의 점수가 기준값을 넘으면 알려 줍니다."}
                </p>
              </div>
            )}
            <CommandSeparator className="mx-0" />
            {connectedAlerts.length > 0 ? (
              <div className="flex items-center justify-between gap-3 p-2">
                <span className="text-muted-foreground flex h-8 items-center px-1 text-sm leading-none">
                  알림 추가
                </span>
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  {selectedScoreDataType ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 cursor-pointer gap-1.5"
                      disabled={createDisabled}
                      onClick={() =>
                        openAlertCreation(
                          "score",
                          scoreAlertUrl(selectedScoreDataType),
                          closePopover,
                          selectedScoreDataType,
                        )
                      }
                    >
                      <Gauge size="base" color="muted" />
                      점수
                    </Button>
                  ) : null}
                  {supportsCostAlert ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 cursor-pointer gap-1.5"
                      disabled={createDisabled}
                      onClick={() =>
                        openAlertCreation(
                          isAggregateCost ? "all_evaluator_cost" : "cost",
                          costAlertUrl,
                          closePopover,
                        )
                      }
                    >
                      <DollarSign size="base" color="muted" />
                      비용
                    </Button>
                  ) : null}
                </div>
              </div>
            ) : (
              <CommandGroup>
                {selectedScoreDataType ? (
                  <CommandItem
                    disabled={createDisabled}
                    onSelect={() =>
                      openAlertCreation(
                        "score",
                        scoreAlertUrl(selectedScoreDataType),
                        closePopover,
                        selectedScoreDataType,
                      )
                    }
                  >
                    <Gauge size="base" color="muted" />
                    <div>
                      <p>점수 기준값</p>
                      <p className="text-muted-foreground text-xs">
                        이 평가자의 점수가 기준값을 넘으면 알림
                      </p>
                    </div>
                    <ArrowUpRight
                      size="base"
                      color="muted"
                      __rawClassName="ml-auto"
                    />
                  </CommandItem>
                ) : null}
                {supportsCostAlert ? (
                  <CommandItem
                    disabled={createDisabled}
                    onSelect={() =>
                      openAlertCreation(
                        isAggregateCost ? "all_evaluator_cost" : "cost",
                        costAlertUrl,
                        closePopover,
                      )
                    }
                  >
                    <DollarSign size="base" color="muted" />
                    <div>
                      <p>비용 기준값</p>
                      <p className="text-muted-foreground text-xs">
                        {isAggregateCost
                          ? "평가자 비용이 기준값을 넘으면 알림"
                          : "이 평가자를 실행하는 데 든 비용 알림"}
                      </p>
                    </div>
                    <ArrowUpRight
                      size="base"
                      color="muted"
                      __rawClassName="ml-auto"
                    />
                  </CommandItem>
                ) : null}
              </CommandGroup>
            )}
            {createDisabled ? (
              <p className="text-muted-foreground px-3 pb-2 text-xs">
                {disabledReason}
              </p>
            ) : null}
          </CommandList>
        </Command>
      )}
    >
      {({ Trigger }) => (
        <Trigger asChild>
          <Button
            type="button"
            variant="outline"
            aria-label={
              isLoading
                ? "평가자 알림을 불러오는 중"
                : alertCount > 0
                  ? `연결된 평가자 알림 ${alertCount}개`
                  : "평가자 알림 추가"
            }
            className="w-auto max-w-full justify-start"
          >
            {isLoading ? (
              <LoaderCircle
                size="base"
                color="default"
                __rawClassName="mr-1 animate-spin"
                aria-hidden="true"
              />
            ) : alertCount > 0 ? (
              <Bell
                size="base"
                color="default"
                __rawClassName="mr-1"
                aria-hidden="true"
              />
            ) : (
              <Plus
                size="base"
                color="default"
                __rawClassName="mr-1"
                aria-hidden="true"
              />
            )}
            <span className="flex-1 text-left">
              {alertCount > 0 ? "알림" : "알림 더하기"}
            </span>
            {!isLoading && alertCount > 0 ? (
              <span className="ml-1 flex shrink-0">
                <Badge color="filled" text={String(alertCount)} />
              </span>
            ) : null}
            <span className="ml-1 flex">
              <DropdownIndicator />
            </span>
          </Button>
        </Trigger>
      )}
    </PopoverController>
  );
}
