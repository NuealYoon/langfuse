import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mutateAsyncMock,
  signOutCleanlyMock,
  showSuccessToastMock,
  showErrorToastMock,
  reportNonTrpcErrorMock,
} = vi.hoisted(() => ({
  mutateAsyncMock: vi.fn(),
  signOutCleanlyMock: vi.fn(),
  showSuccessToastMock: vi.fn(),
  showErrorToastMock: vi.fn(),
  reportNonTrpcErrorMock: vi.fn(),
}));

vi.mock("next-auth/react", () => ({
  useSession: () => ({
    status: "authenticated",
    data: {
      user: {
        email: "user@example.com",
        name: "Test User",
        hasPassword: true,
      },
    },
  }),
}));

vi.mock("next/router", () => ({
  useRouter: () => ({
    query: {},
    push: vi.fn(),
  }),
}));

vi.mock("@/src/features/auth/lib/signOut", () => ({
  signOutCleanly: signOutCleanlyMock,
}));

vi.mock("@/src/features/notifications/showSuccessToast", () => ({
  showSuccessToast: showSuccessToastMock,
}));

vi.mock("@/src/features/notifications/showErrorToast", () => ({
  showErrorToast: showErrorToastMock,
}));

vi.mock("@/src/utils/api", () => ({
  api: {
    useUtils: () => ({ invalidate: vi.fn() }),
    userAccount: {
      updateDisplayName: {
        useMutation: () => ({
          mutate: vi.fn(),
          isPending: false,
        }),
      },
      checkCanDelete: {
        useQuery: () => ({
          data: { canDelete: false, blockingOrganizations: [] },
        }),
      },
      delete: {
        useMutation: () => ({
          mutateAsync: vi.fn(),
          isPending: false,
        }),
      },
      signOutAllSessions: {
        useMutation: () => ({
          mutateAsync: mutateAsyncMock,
          isPending: false,
        }),
      },
    },
  },
  reportNonTrpcError: reportNonTrpcErrorMock,
}));

import { useAccountSettingsPages } from "@/src/features/account/AccountSettingsPage";

function AccountSettingsPage() {
  const [general] = useAccountSettingsPages();
  return general && "content" in general ? general.content : null;
}

describe("SignOutAllSessionsButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("keeps durable revocation success when local sign-out fails", async () => {
    mutateAsyncMock.mockResolvedValue({ success: true });
    signOutCleanlyMock.mockRejectedValue(
      new Error("Network error during signOut"),
    );

    render(<AccountSettingsPage />);

    const buttons = screen.getAllByRole("button", {
      name: "모든 기기에서 로그아웃",
    });
    fireEvent.click(buttons[0]!);
    fireEvent.click(
      screen.getAllByRole("button", { name: "모든 기기에서 로그아웃" })[1] ??
        screen.getByRole("button", { name: "모든 기기에서 로그아웃" }),
    );

    await waitFor(() => {
      expect(showSuccessToastMock).toHaveBeenCalledWith({
        title: "모든 기기에서 로그아웃했습니다",
        description: "모든 로그인을 끊었습니다.",
        operation: "account.revoke_sessions",
      });
    });
    expect(showErrorToastMock).not.toHaveBeenCalled();
    expect(reportNonTrpcErrorMock).toHaveBeenCalled();
  });

  it("reports mutation failure without attempting local sign-out", async () => {
    mutateAsyncMock.mockRejectedValue(new Error("UNAUTHORIZED"));

    render(<AccountSettingsPage />);

    const buttons = screen.getAllByRole("button", {
      name: "모든 기기에서 로그아웃",
    });
    fireEvent.click(buttons[0]!);
    fireEvent.click(
      screen.getAllByRole("button", { name: "모든 기기에서 로그아웃" })[1] ??
        screen.getByRole("button", { name: "모든 기기에서 로그아웃" }),
    );

    await waitFor(() => {
      expect(showErrorToastMock).toHaveBeenCalledWith(
        "모든 기기에서 로그아웃하지 못했습니다",
        "UNAUTHORIZED",
        {
          operation: "account.revoke_sessions",
          errorOrigin: "frontend",
          errorCategory: "internal",
        },
      );
    });
    expect(signOutCleanlyMock).not.toHaveBeenCalled();
    expect(showSuccessToastMock).not.toHaveBeenCalled();
  });
});
