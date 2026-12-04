import { TRPCClientError } from "@trpc/client";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";
import { formatTrpcZodValidationDescription } from "@/src/utils/trpcValidationError";
import type { ToastOperation } from "@/src/features/notifications/toastAnalytics";

// Catch network level errors, e.g. by proxy rate-limiting

/**
 * Check if error was caused by a response parsing failure.
 * This happens when infrastructure (nginx, cloudflare, etc.) returns a non-JSON
 * response body (e.g., empty body on 431, HTML error page on 502/503/504).
 */
const isResponseParseError = (error: TRPCClientError<any>): boolean => {
  return error.cause instanceof SyntaxError;
};

const httpStatusOverride: Record<number, keyof typeof errorTitleMap> = {
  429: "TOO_MANY_REQUESTS",
  524: "TIMEOUT",
};

const errorTitleMap = {
  BAD_REQUEST: "잘못된 요청",
  UNAUTHORIZED: "로그인이 필요합니다",
  FORBIDDEN: "권한이 없습니다",
  NOT_FOUND: "찾을 수 없습니다",
  TIMEOUT: "시간이 초과되었습니다",
  CONFLICT: "다른 변경과 부딪혔습니다",
  PRECONDITION_FAILED: "필요한 조건이 맞지 않습니다",
  PAYLOAD_TOO_LARGE: "보낸 자료가 너무 큽니다",
  METHOD_NOT_SUPPORTED: "쓸 수 없는 요청 방식",
  UNPROCESSABLE_CONTENT: "처리할 수 없는 내용",
  TOO_MANY_REQUESTS: "요청이 너무 많습니다",
  CLIENT_CLOSED_REQUEST: "요청이 중간에 끊겼습니다",
  INTERNAL_SERVER_ERROR: "서버 오류",
  SERVICE_UNAVAILABLE: "서버 오류",
} as const;

const getErrorTitleAndHttpCode = (error: TRPCClientError<any>) => {
  const httpStatus: number =
    typeof error.data?.httpStatus === "number" ? error.data.httpStatus : 500;

  if (
    httpStatus === 422 &&
    error.data?.errorName === "ClickHouseResourceError"
  ) {
    // Handle ClickHouse resource limit errors with specific messaging
    return {
      errorTitle: "시간이 초과되었습니다",
      httpStatus,
    };
  }

  if (httpStatus in httpStatusOverride) {
    return {
      errorTitle: errorTitleMap[httpStatusOverride[httpStatus]],
      httpStatus,
    };
  }

  const errorTitle =
    error.data?.code in errorTitleMap
      ? errorTitleMap[error.data?.code as keyof typeof errorTitleMap]
      : "예상하지 못한 오류";

  return { errorTitle, httpStatus };
};

const getErrorDescription = (httpStatus: number) => {
  switch (httpStatus) {
    case 429:
      return "요청 한도를 넘었습니다. 잠시 뒤 다시 시도하세요.";
    case 524:
      return "처리 시간이 너무 길었습니다. 잠시 뒤 다시 시도하세요.";
    default:
      // Check if it's a 5xx server error
      if (httpStatus >= 500 && httpStatus < 600) {
        return "서버 오류입니다. 문제를 전달받아 고치고 있습니다. 계속되면 지원팀에 알려 주세요.";
      }
      return "내부 오류";
  }
};

export const trpcErrorToast = (error: unknown, operation: ToastOperation) => {
  if (error instanceof TRPCClientError) {
    // Handle infrastructure-level errors that return non-JSON responses
    // (e.g., 431 with empty body, 502/503/504 with HTML error pages)
    if (isResponseParseError(error)) {
      showErrorToast(
        "예상하지 못한 답",
        "요청을 마치지 못했습니다. 다시 시도하고, 계속되면 지원팀에 알려 주세요.",
        classifyTrpcToastError(error, operation),
        "WARNING",
        undefined,
        undefined,
        "trpc",
      );
      return;
    }

    const { errorTitle, httpStatus } = getErrorTitleAndHttpCode(error);

    const path =
      typeof error.data?.path === "string" ? error.data.path : undefined;
    // OTEL trace id attached by the tRPC errorFormatter; absent when OTEL is not
    // running (self-hosted / unsampled). Surfaced so users can share it in
    // support tickets for correlation.
    const traceId =
      typeof error.data?.traceId === "string" ? error.data.traceId : undefined;
    const validationDescription = formatTrpcZodValidationDescription(error);
    const description =
      validationDescription ?? error.message ?? getErrorDescription(httpStatus);

    showErrorToast(
      validationDescription ? "입력이 잘못되었습니다" : errorTitle,
      description,
      classifyTrpcToastError(error, operation),
      httpStatus >= 500 && httpStatus < 600 ? "ERROR" : "WARNING",
      path,
      traceId,
      "trpc",
    );
  } else {
    showErrorToast(
      "예상하지 못한 오류",
      "예상하지 못한 오류가 생겼습니다.",
      classifyTrpcToastError(error, operation),
      "ERROR",
      undefined,
      undefined,
      "trpc",
    );
  }
};
