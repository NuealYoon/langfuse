import { StringNoHTML } from "@langfuse/shared";
import * as z from "zod";

export const organizationNameSchema = StringNoHTML.min(
  3,
  "3자 이상 적으세요",
).max(60, "60자까지 적을 수 있습니다");

export const organizationFormSchema = z.object({
  name: organizationNameSchema,
  aiFeaturesEnabled: z.boolean(),
});

export const organizationOptionalNameSchema = z.object({
  name: organizationNameSchema.optional(),
});
