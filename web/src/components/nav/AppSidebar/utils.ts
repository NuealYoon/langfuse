export type SidebarNotification = {
  id: string;
  title: string;
  description: string;
  createdAt?: string;
  link?: string;
  linkTitle?: string;
  linkImage?: {
    alt: string;
    src: string;
  };
  ttlMs?: number;
};

export const SIDEBAR_NOTIFICATIONS: SidebarNotification[] = [
  {
    id: "lw5-1",
    title: "출시 주간: 1일째",
    description:
      "GitHub Actions에서 평가를 실행해 PR마다 Langfuse 데이터셋으로 시험합니다.",
    link: "https://langfuse.com/changelog/2026-05-25-experiment-ci-cd-gates",
    linkTitle: "더 알아보기",
    createdAt: "2026-05-25",
  },
  {
    id: "lw5-2",
    title: "출시 주간: 2일째",
    description:
      "Langfuse agent skill을 쓰면 화면 없이도 앱을 평가하고 조회하고 기록할 수 있습니다.",
    link: "https://langfuse.com/changelog/2026-05-26-langfuse-agent-skill",
    linkTitle: "더 알아보기",
    createdAt: "2026-05-26",
  },
  {
    id: "lw5-3",
    title: "출시 주간: 3일째",
    description: "화면과 API에서 Observation의 입력과 출력을 빠르게 찾습니다",
    link: "https://langfuse.com/changelog/2026-05-27-clickhouse-full-text-search-fast-mode",
    linkTitle: "더 알아보기",
    createdAt: "2026-05-27",
  },
  {
    id: "lw5-4",
    title: "출시 주간: 4일째",
    description:
      "코드 평가자로 Observation과 평가 실행에 점수를 매깁니다. Python과 TypeScript를 쓸 수 있습니다.",
    link: "https://langfuse.com/changelog/2026-05-28-code-evaluators",
    linkTitle: "더 알아보기",
    createdAt: "2026-05-28",
  },
  {
    id: "lw5-5",
    title: "출시 주간: 5일째",
    description:
      "Langfuse MCP에서 Observation, 지표, 점수, 데이터셋, 의견 등을 쓸 수 있습니다.",
    link: "https://langfuse.com/changelog/2026-05-29-mcp-update",
    linkTitle: "더 알아보기",
    createdAt: "2026-05-29",
  },
];
