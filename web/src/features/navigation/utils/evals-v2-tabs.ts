export const EVALS_V2_TABS = {
  EVALUATORS: "evaluators",
  RULES: "rules",
} as const;

export const getEvalsV2Tabs = (projectId: string) => [
  {
    value: EVALS_V2_TABS.EVALUATORS,
    label: "평가자",
    href: `/project/${projectId}/evals`,
  },
  {
    value: EVALS_V2_TABS.RULES,
    label: "규칙",
    href: `/project/${projectId}/evals/rules`,
  },
];
