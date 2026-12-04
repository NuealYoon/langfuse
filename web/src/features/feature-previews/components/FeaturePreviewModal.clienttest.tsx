/* eslint-disable @repo/prefer-stories-over-client-tests */
import { fireEvent, render, screen } from "@testing-library/react";
import type { Session } from "next-auth";
import { useSession } from "next-auth/react";
import { testFeatureFlags } from "@/src/__tests__/fixtures/feature-flags";

import { ControlledFeaturePreviewModal } from "./ControlledFeaturePreviewModal";
import { FeaturePreviewModal } from "./FeaturePreviewModal";

const mocks = vi.hoisted(() => ({ mutate: vi.fn(), isV4: true }));

vi.mock("next-auth/react", () => ({ useSession: vi.fn() }));
vi.mock("@/src/features/events/hooks/useReadPath", () => ({
  useReadPath: () => ({ isV4: mocks.isV4 }),
  V4_PREVIEW_LABEL: "Fast (Preview)",
}));
vi.mock("@/src/features/events/lib/v4PreviewLabel", () => ({
  useReadPath: () => ({ isV4: mocks.isV4 }),
  V4_PREVIEW_LABEL: "Fast (Preview)",
}));
vi.mock("@/src/features/posthog-analytics/usePostHogClientCapture", () => ({
  usePostHogClientCapture: () => vi.fn(),
}));
vi.mock("@/src/utils/api", () => ({
  api: {
    userAccount: {
      setFeaturePreviewEnabled: {
        useMutation: () => ({ mutate: mocks.mutate, isPending: false }),
      },
    },
  },
}));

vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));

describe("FeaturePreviewModal", () => {
  beforeEach(() => {
    mocks.mutate.mockClear();
    mocks.isV4 = true;
  });

  it("locks Topics on for staff and hides it after opting out of internal view", () => {
    const session = {
      user: {
        email: "member@clickhouse.com",
        featureFlags: testFeatureFlags({
          internalFeatures: true,
          langfuseTopics: false,
        }),
      },
      environment: { enableExperimentalFeatures: false },
    } as Session;
    vi.mocked(useSession).mockReturnValue({
      data: session,
      status: "authenticated",
      update: vi.fn(),
    });
    const modal = <ControlledFeaturePreviewModal open onOpenChange={vi.fn()} />;
    const { rerender } = render(modal);
    fireEvent.click(screen.getByRole("button", { name: /Langfuse Topics/ }));

    const toggle = screen.getByRole("switch", {
      name: "Langfuse Topics 켜고 끄기",
    });
    expect(toggle).toBeChecked();
    expect(toggle).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Langfuse Topics 켜짐" }),
    ).toBeInTheDocument();
    fireEvent.click(toggle);
    expect(mocks.mutate).not.toHaveBeenCalled();

    session.user!.featureFlags.internalFeatures = false;
    rerender(<ControlledFeaturePreviewModal open onOpenChange={vi.fn()} />);
    expect(
      screen.queryByRole("button", { name: /Langfuse Topics/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("switch", { name: "Langfuse Topics 켜고 끄기" }),
    ).not.toBeInTheDocument();
  });

  it("keeps session previews unavailable on the legacy read path despite stored opt-ins", () => {
    mocks.isV4 = false;
    vi.mocked(useSession).mockReturnValue({
      data: {
        user: {
          featureFlags: testFeatureFlags({
            sessionViewV2: true,
            sessionViewV2Timeline: true,
          }),
        },
        environment: { enableExperimentalFeatures: false },
      } as Session,
      status: "authenticated",
      update: vi.fn(),
    });
    render(<ControlledFeaturePreviewModal open onOpenChange={vi.fn()} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "새 Session 화면 쓸 수 없음",
      }),
    );
    for (const name of [
      "새 Session 화면 켜고 끄기",
      "Session 시간 순서 켜고 끄기",
    ]) {
      const toggle = screen.getByRole("switch", { name });
      expect(toggle).not.toBeChecked();
      expect(toggle).toBeDisabled();
    }
  });

  it("renders the session timeline toggle inside Redesigned Session View", () => {
    const onTimelineToggle = vi.fn();

    render(
      <FeaturePreviewModal
        open
        onOpenChange={vi.fn()}
        state={{
          sessionViewV2: { enabled: true, onToggle: vi.fn() },
          sessionViewV2Timeline: {
            enabled: false,
            onToggle: onTimelineToggle,
          },
        }}
      />,
    );

    const timelineToggle = screen.getByRole("switch", {
      name: "Session 시간 순서 켜고 끄기",
    });
    expect(screen.getByRole("link", { name: "의견 보내기" })).toHaveAttribute(
      "href",
      "https://github.com/orgs/langfuse/discussions/18687",
    );
    fireEvent.click(timelineToggle);

    expect(onTimelineToggle).toHaveBeenCalledWith(true);
    expect(
      screen.queryByRole("button", { name: /Session 시간 순서/ }),
    ).not.toBeInTheDocument();
  });
});
