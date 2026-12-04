// @vitest-environment node

import { TRPCClientError } from "@trpc/client";
import { vi } from "vitest";
import { trpcErrorToast } from "@/src/utils/trpcErrorToast";
import { formatTrpcZodValidationDescription } from "@/src/utils/trpcValidationError";

const { showErrorToastMock } = vi.hoisted(() => ({
  showErrorToastMock: vi.fn(),
}));

vi.mock("@/src/features/notifications/showErrorToast", () => ({
  showErrorToast: showErrorToastMock,
}));

const ZOD4_TOO_SMALL_MESSAGE = JSON.stringify([
  {
    origin: "string",
    code: "too_small",
    minimum: 1,
    inclusive: true,
    path: ["name"],
    message: "Too small: expected string to have >=1 characters",
  },
]);

const trpcError = (opts: {
  code: string;
  httpStatus: number;
  message: string;
  path?: string;
  zodError?: unknown;
  traceId?: string;
}) =>
  TRPCClientError.from({
    error: {
      code: -32600,
      message: opts.message,
      data: {
        code: opts.code,
        httpStatus: opts.httpStatus,
        ...(opts.path !== undefined ? { path: opts.path } : {}),
        ...(opts.zodError !== undefined ? { zodError: opts.zodError } : {}),
        ...(opts.traceId !== undefined ? { traceId: opts.traceId } : {}),
      },
    },
  });

describe("formatTrpcZodValidationDescription", () => {
  it("turns a Zod 4 JSON issue list into field: message lines", () => {
    const error = trpcError({
      code: "BAD_REQUEST",
      httpStatus: 400,
      message: ZOD4_TOO_SMALL_MESSAGE,
    });

    expect(formatTrpcZodValidationDescription(error)).toBe(
      "name: Too small: expected string to have >=1 characters",
    );
  });

  it("extracts an issue list prefixed with human text", () => {
    const error = trpcError({
      code: "BAD_REQUEST",
      httpStatus: 400,
      message: `Invalid input, ${ZOD4_TOO_SMALL_MESSAGE}`,
    });

    expect(formatTrpcZodValidationDescription(error)).toBe(
      "name: Too small: expected string to have >=1 characters",
    );
  });

  it("joins multiple issues and uses flattenError when the message is not JSON", () => {
    const error = trpcError({
      code: "BAD_REQUEST",
      httpStatus: 400,
      message: "Invalid input",
      zodError: {
        formErrors: ["Fix the form"],
        fieldErrors: {
          name: ["Too small: expected string to have >=1 characters"],
          slug: ["Required"],
        },
      },
    });

    expect(formatTrpcZodValidationDescription(error)).toBe(
      [
        "name: Too small: expected string to have >=1 characters",
        "slug: Required",
        "Fix the form",
      ].join("\n"),
    );
  });

  it("returns null for a non-Zod BAD_REQUEST", () => {
    const error = trpcError({
      code: "BAD_REQUEST",
      httpStatus: 400,
      message: "Invalid input, projectId is required",
    });

    expect(formatTrpcZodValidationDescription(error)).toBeNull();
  });
});

describe("trpcErrorToast", () => {
  beforeEach(() => {
    showErrorToastMock.mockClear();
  });

  it("classifies a pathless response parse failure as tRPC", () => {
    trpcErrorToast(
      new TRPCClientError("Unexpected token", {
        cause: new SyntaxError("Unexpected token"),
      }),
      "prompts.create",
    );

    expect(showErrorToastMock).toHaveBeenCalledWith(
      "예상하지 못한 답",
      "요청을 마치지 못했습니다. 다시 시도하고, 계속되면 지원팀에 알려 주세요.",
      {
        operation: "prompts.create",
        errorOrigin: "network",
        errorCategory: "transient",
      },
      "WARNING",
      undefined,
      undefined,
      "trpc",
    );
  });

  it("shows a readable Invalid input toast instead of the Zod JSON dump", () => {
    trpcErrorToast(
      trpcError({
        code: "BAD_REQUEST",
        httpStatus: 400,
        path: "prompts.create",
        message: ZOD4_TOO_SMALL_MESSAGE,
      }),
      "prompts.create",
    );

    expect(showErrorToastMock).toHaveBeenCalledWith(
      "입력이 잘못되었습니다",
      "name: Too small: expected string to have >=1 characters",
      {
        errorOrigin: "backend",
        errorCategory: "user_input",
        operation: "prompts.create",
        trpcCode: "BAD_REQUEST",
        httpStatus: 400,
      },
      "WARNING",
      "prompts.create",
      undefined,
      "trpc",
    );
  });

  it("keeps the generic Bad Request title for non-Zod 4xx errors", () => {
    trpcErrorToast(
      trpcError({
        code: "BAD_REQUEST",
        httpStatus: 400,
        path: "prompts.create",
        message: "Invalid input, projectId is required",
      }),
      "prompts.create",
    );

    expect(showErrorToastMock).toHaveBeenCalledWith(
      "잘못된 요청",
      "Invalid input, projectId is required",
      {
        errorOrigin: "frontend",
        errorCategory: "internal",
        operation: "prompts.create",
        trpcCode: "BAD_REQUEST",
        httpStatus: 400,
      },
      "WARNING",
      "prompts.create",
      undefined,
      "trpc",
    );
  });

  it("forwards the OTEL trace id to the toast when present", () => {
    trpcErrorToast(
      trpcError({
        code: "INTERNAL_SERVER_ERROR",
        httpStatus: 500,
        path: "prompts.create",
        message: "Something went wrong",
        traceId: "abc123def456",
      }),
      "prompts.create",
    );

    expect(showErrorToastMock).toHaveBeenCalledWith(
      "서버 오류",
      "Something went wrong",
      {
        errorId: "abc123def456",
        errorOrigin: "backend",
        errorCategory: "internal",
        operation: "prompts.create",
        trpcCode: "INTERNAL_SERVER_ERROR",
        httpStatus: 500,
      },
      "ERROR",
      "prompts.create",
      "abc123def456",
      "trpc",
    );
  });

  it.each([
    ["FORBIDDEN", 403, "permission"],
    ["TOO_MANY_REQUESTS", 429, "rate_limit"],
    ["NOT_FOUND", 404, "product_state"],
    ["PAYLOAD_TOO_LARGE", 413, "resource_limit"],
    ["TIMEOUT", 524, "transient"],
  ] as const)(
    "classifies %s (%i) as %s telemetry",
    (code, httpStatus, errorCategory) => {
      trpcErrorToast(
        trpcError({
          code,
          httpStatus,
          path: "prompts.create",
          message: "Expected failure",
        }),
        "prompts.create",
      );

      expect(showErrorToastMock).toHaveBeenCalledWith(
        expect.any(String),
        "Expected failure",
        {
          errorOrigin: errorCategory === "transient" ? "network" : "backend",
          errorCategory,
          operation: "prompts.create",
          trpcCode: code,
          httpStatus,
        },
        expect.any(String),
        "prompts.create",
        undefined,
        "trpc",
      );
    },
  );
});
