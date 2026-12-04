/* eslint-disable @typescript-eslint/no-use-before-define */
import { Fragment, useEffect, useRef, useState } from "react";

import {
  systemRoleAccessRights,
  type SystemRolePolicy,
} from "@langfuse/shared/rbac";
import { type SystemRole } from "@langfuse/shared/src/db";
import { Badge } from "@/src/components/design-system/Badge/Badge";
import { cn } from "@/src/utils/tailwind";

const resourceKindLabels: Record<ResourceKind, string> = {
  organization: "조직",
  project: "프로젝트",
};

const resourceKindOrder: ResourceKind[] = ["organization", "project"];

const actionOrder = [
  "read",
  "create",
  "update",
  "save",
  "delete",
  "CUD",
  "CRUD",
];

const entityLabels: Record<string, string> = {
  projects: "프로젝트 관리",
  organization: "조직",
  organizationMembers: "조직 구성원",
  langfuseCloudBilling: "결제",
  orgAuditLogs: "조직 감사 기록",
  projectAuditLogs: "프로젝트 감사 기록",
  projectMembers: "프로젝트 구성원",
  apiKeys: "API 키",
  objects: "객체",
  traces: "Traces",
  media: "Media",
  scores: "점수",
  scoreConfigs: "점수 설정",
  annotationQueues: "사람 평가 목록",
  annotationQueueAssignments: "사람 평가 목록 배정",
  project: "프로젝트",
  integrations: "Integrations",
  datasets: "Datasets",
  prompts: "Prompt",
  promptProtectedLabels: "Prompt의 보호된 이름표",
  dashboards: "대시보드",
  models: "모델",
  batchExports: "묶어 내보내기",
  evaluator: "평가자",
  evaluationRule: "평가 규칙",
  evalJobExecution: "평가 작업 실행",
  evalDefaultModel: "평가 기본 모델",
  llmApiKeys: "LLM API 키",
  llmSchemas: "LLM 스키마",
  llmTools: "LLM 도구",
  playground: "Playground",
  comments: "의견",
  promptExperiments: "Prompt 평가 실행",
  TableViewPresets: "저장한 보기",
  automations: "자동 실행",
  alerts: "알림",
  gateway: "AI Gateway",
  experiments: "평가 실행",
  sessions: "Sessions",
  metrics: "Metrics",
  feedback: "Feedback",
};

/** RolePermissionList groups permissions by resource kind and entity. */
export const RolePermissionList = ({ role }: { role: SystemRole }) => {
  const { policies } = systemRoleAccessRights[role];

  if (policies.length === 0)
    return (
      <p className="text-muted-foreground text-xs italic">
        받은 권한이 없습니다.
      </p>
    );

  return (
    <div className="grid grid-cols-[max-content_1fr] items-center gap-x-6 gap-y-2 pb-5">
      {resourceKindOrder.map((kind) => {
        const scopes = policies
          .filter((policy) => policy.resourceKind === kind)
          .flatMap((policy) => policy.actions);
        if (scopes.length === 0) return null;

        return (
          <Fragment key={kind}>
            <SectionHeader label={resourceKindLabels[kind]} />
            {groupByEntity(scopes).map((group) => (
              <div key={group.entity} className="contents">
                <span className="pl-4 text-xs leading-tight font-bold whitespace-nowrap">
                  {group.title}
                </span>
                <div className="flex flex-wrap gap-1 pr-4">
                  {group.actions.map((action) => (
                    <Badge
                      key={action}
                      color="outline"
                      size="sm"
                      text={action}
                    />
                  ))}
                </div>
              </div>
            ))}
          </Fragment>
        );
      })}
    </div>
  );
};

/** SectionHeader adds a shadow while pinned. */
const SectionHeader = ({ label }: { label: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let root: HTMLElement | null = el.parentElement;
    while (root && getComputedStyle(root).overflowY === "visible")
      root = root.parentElement;
    const observer = new IntersectionObserver(
      // Pinned headers clip by one pixel.
      ([entry]) => setStuck(entry.intersectionRatio < 1),
      { root, threshold: [1] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span
      ref={ref}
      className={cn(
        "bg-modal text-muted-foreground sticky -top-px z-10 col-span-2 block px-4 pt-4 pb-2 text-[0.65rem] font-bold tracking-wider uppercase",
        stuck && "shadow-[0_8px_8px_-4px_hsl(var(--modal))]",
      )}
    >
      {label}
    </span>
  );
};

/** groupByEntity groups scope actions by entity and sorts each group. */
const groupByEntity = (scopes: string[]): EntityGroup[] => {
  const byEntity = new Map<string, string[]>();
  for (const scope of scopes) {
    const separator = scope.indexOf(":");
    const entity = separator === -1 ? scope : scope.slice(0, separator);
    const action = separator === -1 ? scope : scope.slice(separator + 1);
    const actions = byEntity.get(entity) ?? [];
    if (!actions.includes(action)) actions.push(action);
    byEntity.set(entity, actions);
  }
  return Array.from(byEntity.entries()).map(([entity, actions]) => ({
    entity,
    title: entityLabels[entity] ?? entity,
    actions: [...actions].sort(compareActions),
  }));
};

/** compareActions puts unranked actions last, alphabetically. */
const compareActions = (a: string, b: string): number => {
  const rankA = actionOrder.indexOf(a);
  const rankB = actionOrder.indexOf(b);
  if (rankA === -1 && rankB === -1) return a.localeCompare(b);
  if (rankA === -1) return 1;
  if (rankB === -1) return -1;
  return rankA - rankB;
};

export const rolePermissionCountLabel = (role: SystemRole): string =>
  `${rolePermissionCount(role)} ${rolePermissionNoun(role)}`;

export const rolePermissionNoun = (role: SystemRole): string =>
  rolePermissionCount(role) === 1 ? "permission" : "permissions";

export const rolePermissionCount = (role: SystemRole): number =>
  systemRoleAccessRights[role].policies.reduce(
    (total, policy) => total + policy.actions.length,
    0,
  );

type ResourceKind = SystemRolePolicy["resourceKind"];

type EntityGroup = {
  entity: string;
  title: string;
  actions: string[];
};
