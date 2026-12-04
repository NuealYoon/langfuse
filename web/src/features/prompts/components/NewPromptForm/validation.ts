import { z } from "zod";
import {
  ChatMessageType,
  PlaceholderMessageSchema,
  PromptChatMessageListSchema,
  PromptNameSchema,
  TextPromptContentSchema,
  COMMIT_MESSAGE_MAX_LENGTH,
  PromptType,
} from "@langfuse/shared";

const NewPromptBaseSchema = z.object({
  name: PromptNameSchema,
  isActive: z.boolean({
    error: "Prompt를 바로 쓸지 정하세요",
  }),
  config: z.string().refine(validateJson, "설정은 올바른 JSON이어야 합니다"),
  commitMessage: z
    .string()
    .trim()
    .max(COMMIT_MESSAGE_MAX_LENGTH)
    .transform((val) => (val === "" ? undefined : val))
    .optional(),
});

const NewChatPromptSchema = NewPromptBaseSchema.extend({
  type: z.literal(PromptType.Chat),
  chatPrompt: z
    .array(z.any())
    .refine(
      (messages: Array<{ type?: ChatMessageType; content?: string }>) =>
        messages.every((message) => {
          const isPlaceholder = message?.type === ChatMessageType.Placeholder;
          return (
            !isPlaceholder ||
            PlaceholderMessageSchema.safeParse(message).success
          );
        }),
      "자리 표시 이름은 영문자로 시작하고, 영문자 · 숫자 · 밑줄만 쓸 수 있습니다",
    )
    .refine(
      (messages: Array<{ type?: ChatMessageType; content?: string }>) =>
        messages.every((message) => {
          const isPlaceholder = message?.type === ChatMessageType.Placeholder;
          return isPlaceholder || Boolean(message?.content?.trim()?.length);
        }),
      "대화 글을 적거나 빈 글을 빼세요",
    ),
  textPrompt: z.string(),
});

const NewTextPromptSchema = NewPromptBaseSchema.extend({
  type: z.literal(PromptType.Text),
  chatPrompt: z.array(z.any()),
  textPrompt: TextPromptContentSchema,
});

export const NewPromptFormSchema = z.discriminatedUnion("type", [
  NewChatPromptSchema,
  NewTextPromptSchema,
]);
export type NewPromptFormSchemaType = z.infer<typeof NewPromptFormSchema>;

export const PromptVariantSchema = z.union([
  z.object({
    type: z.literal(PromptType.Chat),
    prompt: PromptChatMessageListSchema,
  }),
  z.object({
    type: z.literal(PromptType.Text),
    prompt: z.string(),
  }),
]);
export type PromptVariant = z.infer<typeof PromptVariantSchema>;

function validateJson(content: string): boolean {
  try {
    JSON.parse(content);

    return true;
  } catch (_e) {
    return false;
  }
}
