import { z } from "zod";
import {
  LLMAdapter,
  BedrockConfigSchema,
  OpenAIConfigSchema,
  VertexAIConfigSchema,
} from "@langfuse/shared";

const LlmApiKeyInputSchema = z.object({
  projectId: z.string(),
  provider: z
    .string()
    .min(1)
    .regex(/^[^:]+$/, "제공 업체 이름에는 콜론(:)을 쓸 수 없습니다"),
  adapter: z.enum(LLMAdapter),
  baseURL: z.url().nullish(),
  withDefaultModels: z.boolean().optional(),
  customModels: z.array(z.string().min(1)).optional(),
  config: z
    .union([VertexAIConfigSchema, BedrockConfigSchema, OpenAIConfigSchema])
    .optional(),
  extraHeaders: z.record(z.string(), z.string()).optional(),
});

export const CreateLlmApiKey = LlmApiKeyInputSchema.extend({
  secretKey: z.string().min(1),
});

export const UpdateLlmApiKey = LlmApiKeyInputSchema.extend({
  secretKey: z
    .string()
    .optional()
    .refine((val) => !val || val.length >= 1, "비밀 키를 적으세요"),
  id: z.string(),
});

export const CreateOrganizationLlmApiKey = CreateLlmApiKey.omit({
  projectId: true,
}).extend({
  orgId: z.string(),
});

export const UpdateOrganizationLlmApiKey = UpdateLlmApiKey.omit({
  projectId: true,
}).extend({
  orgId: z.string(),
});

export const AuthMethod = {
  ApiKey: "api-key",
  AccessKeys: "access-keys",
  DefaultCredentials: "default-credentials",
} as const;

export const BedrockAuthMethodSchema = z.enum([
  AuthMethod.ApiKey,
  AuthMethod.AccessKeys,
  AuthMethod.DefaultCredentials,
]);

export type BedrockAuthMethod = z.infer<typeof BedrockAuthMethodSchema>;
