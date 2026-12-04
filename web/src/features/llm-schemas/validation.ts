import { z } from "zod";
import { LLMJSONSchema } from "@langfuse/shared";

export const LLMSchemaNameSchema = z
  .string()
  .regex(
    /^[a-zA-Z0-9\._-]+$/,
    "이름에는 영문자, 숫자, 하이픈(-), 마침표(.), 밑줄(_)만 쓸 수 있습니다",
  )
  .min(1, "이름을 적으세요");

const LLMSchemaInput = z.object({
  name: LLMSchemaNameSchema,
  description: z.string(),
  schema: LLMJSONSchema,
});

export const CreateLlmSchemaInput = LLMSchemaInput.extend({
  projectId: z.string(),
});

export const UpdateLlmSchemaInput = LLMSchemaInput.extend({
  id: z.string(),
  projectId: z.string(),
});

export const DeleteLlmSchemaInput = z.object({
  id: z.string(),
  projectId: z.string(),
});
