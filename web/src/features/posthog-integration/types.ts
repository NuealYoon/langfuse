import { z } from "zod";

export const posthogIntegrationFormSchema = z.object({
  posthogHostname: z.url().transform((v) => new URL(v).href),
  // Write-only: blank keeps the persisted credential (required on create,
  // enforced server-side and via page-level superRefine).
  posthogProjectApiKey: z
    .string()
    .refine((v) => v === "" || v.startsWith("phc_"), {
      message:
        "PostHog 프로젝트 API 키는 'phc_'로 시작해야 합니다. PostHog의 프로젝트 설정에 있습니다.",
    })
    .optional(),
  enabled: z.boolean(),
  exportSource: z
    .enum(["EVENTS", "TRACES_OBSERVATIONS", "TRACES_OBSERVATIONS_EVENTS"])
    .default("TRACES_OBSERVATIONS"),
});
