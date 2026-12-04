import type { z } from "zod";
import {
  BlobStorageIntegrationType,
  STORAGE_ROLE_ARN_INVALID_MESSAGE,
  STORAGE_ROLE_ARN_REGEX,
  STORAGE_ROLE_PREFIX_INVALID_MESSAGE,
  STORAGE_ROLE_PREFIX_REGEX,
  StorageIntegrationAuthType,
} from "@langfuse/shared";

// 27h covers all real-world TZ offsets (UTC-12 to UTC+14 = 26h span + 1h margin).
// The HTML date picker sends YYYY-MM-DD parsed as UTC midnight; on a UTC server,
// an east-of-UTC user's local today can be up to 14h ahead of server UTC.
const MAX_EXPORT_START_DATE_FUTURE_MS = 27 * 60 * 60 * 1000;

export function exportStartDateNotInFuture(d: Date | null | undefined) {
  return !d || d.getTime() <= Date.now() + MAX_EXPORT_START_DATE_FUTURE_MS;
}

export const EXPORT_START_DATE_FUTURE_ERROR =
  "내보내기 시작 날짜는 앞으로 올 날짜일 수 없습니다(시간대 차이로 27시간까지는 됩니다)";

export function validateExportFieldGroups(
  data: { exportFieldGroups: unknown[] },
  ctx: z.RefinementCtx,
) {
  // Field groups apply to all export sources (legacy observations honor them
  // too), so core is required regardless of the selected source.
  if (!data.exportFieldGroups.includes("core")) {
    ctx.addIssue({
      code: "custom",
      message: "Core 항목 묶음은 꼭 골라야 합니다",
      path: ["exportFieldGroups"],
    });
  }
}

export function validateRoleAuth(
  data: {
    type: string;
    region: string;
    authType?: string;
    roleArn?: string | null;
    prefix?: string;
  },
  ctx: z.RefinementCtx,
) {
  if (data.authType !== StorageIntegrationAuthType.ROLE_ARN) return;
  if (data.type !== BlobStorageIntegrationType.S3) {
    ctx.addIssue({
      code: "custom",
      message: "IAM 역할 인증은 Amazon S3에서만 쓸 수 있습니다",
      path: ["authType"],
    });
  }
  if (data.region.trim().toLowerCase() === "auto") {
    ctx.addIssue({
      code: "custom",
      message: "IAM 역할 인증에는 버킷의 AWS 리전이 필요합니다",
      path: ["region"],
    });
  }
  if (!STORAGE_ROLE_ARN_REGEX.test(data.roleArn?.trim() ?? "")) {
    ctx.addIssue({
      code: "custom",
      message: STORAGE_ROLE_ARN_INVALID_MESSAGE,
      path: ["roleArn"],
    });
  }
  if (data.prefix && !STORAGE_ROLE_PREFIX_REGEX.test(data.prefix)) {
    ctx.addIssue({
      code: "custom",
      message: STORAGE_ROLE_PREFIX_INVALID_MESSAGE,
      path: ["prefix"],
    });
  }
}

/**
 * Azure container names must be 3-63 characters, lowercase letters, numbers,
 * and hyphens only. Must start and end with a letter or number. No consecutive
 * hyphens.
 *
 * @see https://learn.microsoft.com/en-us/rest/api/storageservices/naming-and-referencing-containers--blobs--and-metadata#container-names
 */
export const AZURE_CONTAINER_NAME_REGEX =
  /^[a-z0-9](?!.*--)[a-z0-9-]{1,61}[a-z0-9]$/;

const AZURE_CONTAINER_NAME_ERROR =
  "Azure 컨테이너 이름은 3~63자이고 영어 소문자 · 숫자 · 하이픈만 쓸 수 있습니다. 글자나 숫자로 시작하고 끝나야 하며 하이픈을 잇달아 쓸 수 없습니다.";

export function validateAzureContainerName(
  data: { type: string; bucketName: string },
  ctx: z.RefinementCtx,
) {
  if (!data.bucketName) return;
  if (
    data.type === "AZURE_BLOB_STORAGE" &&
    !AZURE_CONTAINER_NAME_REGEX.test(data.bucketName)
  ) {
    ctx.addIssue({
      code: "custom",
      message: AZURE_CONTAINER_NAME_ERROR,
      path: ["bucketName"],
    });
  }
}
