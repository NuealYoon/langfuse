import { render, screen } from "@testing-library/react";

import AIFeatureSwitch from "./AIFeatureSwitch";

const mocks = vi.hoisted(() => ({
  isLangfuseCloud: true,
  aiFeaturesTracingConfigured: true,
  organization: {
    id: "org-1",
    aiFeaturesEnabled: true,
    aiTelemetryEnabled: true,
  } as {
    id: string;
    aiFeaturesEnabled: boolean;
    aiTelemetryEnabled: boolean;
  } | null,
  hasAccess: true,
}));

vi.mock("next-auth/react", () => ({
  useSession: () => ({
    data: {
      environment: {
        aiFeaturesTracingConfigured: mocks.aiFeaturesTracingConfigured,
      },
    },
    update: vi.fn(),
  }),
}));

vi.mock("@/src/features/posthog-analytics/usePostHogClientCapture", () => ({
  usePostHogClientCapture: () => vi.fn(),
}));

vi.mock("@/src/features/rbac/utils/checkOrganizationAccess", () => ({
  useHasOrganizationAccess: () => mocks.hasAccess,
}));

vi.mock("@/src/features/organizations/hooks", () => ({
  useLangfuseCloudRegion: () => ({
    isLangfuseCloud: mocks.isLangfuseCloud,
    region: mocks.isLangfuseCloud ? "US" : undefined,
  }),
  useQueryOrganization: () => mocks.organization,
}));

vi.mock("@/src/utils/api", () => ({
  api: {
    useUtils: () => ({
      organizations: { byId: { invalidate: vi.fn() } },
    }),
    organizations: {
      update: {
        useMutation: () => ({
          mutate: vi.fn(),
          isPending: false,
        }),
      },
    },
  },
}));

vi.mock("@/src/components/layouts/header", () => ({
  default: ({ title }: { title: string }) => <h2>{title}</h2>,
}));

describe("AIFeatureSwitch", () => {
  beforeEach(() => {
    mocks.isLangfuseCloud = true;
    mocks.aiFeaturesTracingConfigured = true;
    mocks.organization = {
      id: "org-1",
      aiFeaturesEnabled: true,
      aiTelemetryEnabled: true,
    };
    mocks.hasAccess = true;
  });

  it("hides product-improvement telemetry when the AI-features project is not configured", () => {
    mocks.aiFeaturesTracingConfigured = false;

    render(<AIFeatureSwitch />);

    expect(screen.getByText("조직에서 AI 기능 쓰기")).toBeInTheDocument();
    expect(
      screen.queryByText("제품 · 서비스 개선을 위한 AI 데이터 사용"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Traces are sent to Langfuse Cloud/),
    ).not.toBeInTheDocument();
  });

  it("shows product-improvement telemetry on Cloud when AI features and tracing are on", () => {
    render(<AIFeatureSwitch />);

    expect(
      screen.getByText("제품 · 서비스 개선을 위한 AI 데이터 사용"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Traces are sent to Langfuse Cloud/),
    ).not.toBeInTheDocument();
  });

  it("hides product-improvement telemetry on self-hosted even when tracing is configured", () => {
    mocks.isLangfuseCloud = false;

    render(<AIFeatureSwitch />);

    expect(
      screen.queryByText("제품 · 서비스 개선을 위한 AI 데이터 사용"),
    ).not.toBeInTheDocument();
  });
});
