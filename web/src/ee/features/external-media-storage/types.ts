import {
  BLOB_STORAGE_REGION_INVALID_MESSAGE,
  BLOB_STORAGE_REGION_REGEX,
  STORAGE_ROLE_ARN_INVALID_MESSAGE,
  STORAGE_ROLE_PREFIX_INVALID_MESSAGE,
  STORAGE_ROLE_PREFIX_REGEX,
  STORAGE_ROLE_ARN_REGEX,
} from "@langfuse/shared";
import { z } from "zod";

export const externalMediaStorageFormSchema = z
  .object({
    type: z.enum(["S3", "S3_COMPATIBLE"]),
    authType: z.enum(["ACCESS_KEYS", "ROLE_ARN"]).optional(),
    bucketName: z.string().trim().min(1, "버킷 이름을 적으세요"),
    endpoint: z.url().optional().nullable(),
    region: z
      .string()
      .trim()
      .min(1, "리전을 적으세요")
      .regex(BLOB_STORAGE_REGION_REGEX, {
        message: BLOB_STORAGE_REGION_INVALID_MESSAGE,
      }),
    accessKeyId: z.string().trim().nullable().optional(),
    secretAccessKey: z.string().nullable().optional(),
    roleArn: z.string().trim().nullable().optional(),
    prefix: z
      .string()
      .trim()
      .refine((value) => !value || value.endsWith("/"), {
        message: "경로 앞부분은 슬래시(/)로 끝나야 합니다",
      })
      .optional()
      .or(z.literal("")),
    forcePathStyle: z.boolean(),
  })
  .superRefine((values, ctx) => {
    if (values.type === "S3_COMPATIBLE" && !values.endpoint) {
      ctx.addIssue({
        code: "custom",
        path: ["endpoint"],
        message: "S3 호환 저장소에는 엔드포인트 URL이 필요합니다",
      });
    }
    if (values.authType !== "ROLE_ARN") {
      if (!values.accessKeyId) {
        ctx.addIssue({
          code: "custom",
          path: ["accessKeyId"],
          message: "접근 키 ID를 적으세요",
        });
      }
      return;
    }
    if (values.type !== "S3") {
      ctx.addIssue({
        code: "custom",
        path: ["authType"],
        message: "IAM 역할 인증은 Amazon S3에서만 쓸 수 있습니다",
      });
    }
    if (values.region.toLowerCase() === "auto") {
      ctx.addIssue({
        code: "custom",
        path: ["region"],
        message: "IAM 역할 인증에는 버킷의 AWS 리전이 필요합니다",
      });
    }
    if (!values.roleArn || !STORAGE_ROLE_ARN_REGEX.test(values.roleArn)) {
      ctx.addIssue({
        code: "custom",
        path: ["roleArn"],
        message: STORAGE_ROLE_ARN_INVALID_MESSAGE,
      });
    }
    if (values.prefix && !STORAGE_ROLE_PREFIX_REGEX.test(values.prefix)) {
      ctx.addIssue({
        code: "custom",
        path: ["prefix"],
        message: STORAGE_ROLE_PREFIX_INVALID_MESSAGE,
      });
    }
  });

export type ExternalMediaStorageFormValues = z.infer<
  typeof externalMediaStorageFormSchema
>;
