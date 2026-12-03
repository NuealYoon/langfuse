import { ZodModelConfig } from "@langfuse/shared";
import z from "zod";

export const CreateExperimentData = z.object({
  name: z
    .string()
    .min(1, "평가 한 번의 이름을 적으세요")
    .transform((str) => str.trim()),
  runName: z.string().min(1, "실행 이름이 필요합니다"),
  promptId: z.string().min(1, "프롬프트를 고르세요"),
  datasetId: z.string().min(1, "데이터셋을 고르세요"),
  datasetVersion: z.coerce.date().optional(),
  description: z.string().max(1000).optional(),
  modelConfig: z.object({
    provider: z.string().min(1, "제공자를 고르세요"),
    model: z.string().min(1, "모델을 고르세요"),
    modelParams: ZodModelConfig,
  }),
  structuredOutputSchema: z.record(z.string(), z.unknown()).optional(),
});

export type CreateExperiment = z.infer<typeof CreateExperimentData>;
