import { z } from "zod";

import { parsePriceInput } from "@/src/features/models/fns/parsePriceInput";
import {
  duplicateNameIndexes,
  PricingTierConditionSchema,
  PricingTierInputSchema,
  tiersMissingConditions,
  validatePricingTiers,
} from "@langfuse/shared";

// Usage keys follow the shared write contract (`PricingTierInputSchema`), which
// accepts any string. Narrowing them here makes rows written through the
// public API unreadable, and one such row fails the whole model list.
const UsageTypeSchema = z.string();
const PriceSchema = z.number().nonnegative();
const TokenizerSchema = z.enum(["openai", "claude"]).nullish();
// Input version: allows optional prices for form
const PriceMapInputSchema = z.record(UsageTypeSchema, PriceSchema.optional());

// Output version: filtered to only defined prices. A price of 0 is a real,
// deliberate price — dropping it deleted the usage type on the next save.
const PriceMapSchema = PriceMapInputSchema.transform((obj) => {
  return Object.fromEntries(
    Object.entries(obj).filter(([_, value]) => value != null),
  ) as Record<string, number>;
}).pipe(z.record(UsageTypeSchema, PriceSchema));

const PricingTierSchema = z.object({
  id: z.string(),
  name: z.string(),
  isDefault: z.boolean(),
  priority: z.number(),
  conditions: z.array(PricingTierConditionSchema),
  prices: PriceMapSchema,
});

/**
 * A usage type row is identified by its opaque `key`, never by its name: the
 * name is the value being edited, and deriving row identity from it is what
 * broke renames in two earlier attempts at this editor.
 */
const FormUsageTypeSchema = z.object({
  key: z.string(),
  // Trimmed here, so every later check and the submitted payload see one
  // normalised name. The value in the input is untouched while typing.
  name: z.string().trim().min(1, "사용 종류를 적으세요"),
});

export type FormUsageType = z.infer<typeof FormUsageTypeSchema>;

// Form-level tier schema. Prices are keyed by usage type row key and held as
// strings, so a half-typed "0." or "0.0000025" survives every keystroke.
const FormPricingTierSchema = z.object({
  name: z.string().trim().min(1, "단계 이름을 적으세요"),
  isDefault: z.boolean(),
  conditions: z.array(PricingTierConditionSchema),
  prices: z.record(z.string(), z.string()),
});

// Use input type for form (allows optional/default fields)
export type FormPricingTier = z.input<typeof FormPricingTierSchema>;

export const GetModelResultSchema = z.object({
  id: z.string(),
  projectId: z.string().nullable(),
  modelName: z.string(),
  matchPattern: z.string(),
  tokenizerConfig: z.union([
    z.record(z.string(), z.union([z.string(), z.coerce.number()])).nullable(),
    z.string(),
  ]),
  tokenizerId: TokenizerSchema,
  pricingTiers: z.array(PricingTierSchema),
});

export type GetModelResult = z.infer<typeof GetModelResultSchema>;

export const UpsertModelSchema = z
  .object({
    modelId: z.string().nullable(),
    projectId: z.string(),
    modelName: z.string().min(1),
    matchPattern: z.string().min(1),
    tokenizerId: z
      .enum(["openai", "claude", "None"])
      .nullish()
      .transform((value) => {
        return value === "None" ? null : value;
      })
      .pipe(TokenizerSchema.nullish()),
    tokenizerConfig: z
      .record(z.string(), z.union([z.string(), z.coerce.number()]))
      .optional(),
    pricingTiers: z.array(PricingTierInputSchema),
  })
  .refine(
    (data) => {
      const result = validatePricingTiers(data.pricingTiers);
      return result.valid;
    },
    {
      message: "가격 단계 설정이 올바르지 않습니다",
      path: ["pricingTiers"],
    },
  );

export const FormUpsertModelSchema = z
  .object({
    modelName: z.string().min(1),
    matchPattern: z.string().min(1),
    tokenizerId: z.enum(["openai", "claude", "None"]).nullish(),
    tokenizerConfig: z
      .string()
      .refine(
        (value) => {
          try {
            JSON.parse(value);
            return true;
          } catch {
            return false;
          }
        },
        {
          message: "Tokenizer 설정은 올바른 JSON이어야 합니다",
        },
      )
      .transform((value) => (value === "{}" ? undefined : value))
      .nullish(),
    // Usage types are model-level: the API requires every tier to price the
    // same set of keys, so the form models them once instead of per tier.
    usageTypes: z.array(FormUsageTypeSchema).min(1),
    pricingTiers: z.array(FormPricingTierSchema).min(1),
  })
  // Only cross-field rules live here; anything about a single value is on the
  // field itself, so there is one definition per rule.
  .superRefine(({ usageTypes, pricingTiers }, ctx) => {
    duplicateNameIndexes(usageTypes).forEach(([index, name]) =>
      ctx.addIssue({
        code: "custom",
        path: ["usageTypes", index, "name"],
        message: `사용 종류 "${name}"이(가) 겹칩니다`,
      }),
    );

    // The API's rule, reused rather than restated — the form's job is only to
    // point at the offending field.
    duplicateNameIndexes(pricingTiers).forEach(([index]) =>
      ctx.addIssue({
        code: "custom",
        path: ["pricingTiers", index, "name"],
        message: "단계 이름은 서로 달라야 합니다",
      }),
    );
    tiersMissingConditions(pricingTiers).forEach((index) =>
      ctx.addIssue({
        code: "custom",
        path: ["pricingTiers", index, "conditions"],
        message: "기본이 아닌 단계에는 조건이 하나 이상 있어야 합니다",
      }),
    );

    pricingTiers.forEach((tier, tierIndex) => {
      usageTypes.forEach((row) => {
        if (parsePriceInput(tier.prices[row.key]) === null) {
          ctx.addIssue({
            code: "custom",
            path: ["pricingTiers", tierIndex, "prices", row.key],
            message: "0 이상의 가격을 적으세요",
          });
        }
      });
    });
  });

// Use input type for form (allows optional/default fields from Zod schemas)
export type FormUpsertModel = z.input<typeof FormUpsertModelSchema>;

export enum PriceUnit {
  PerUnit = "per unit",
  Per1KUnits = "per 1K units",
  Per1MUnits = "per 1M units",
}

export const priceUnitLabels: Record<PriceUnit, string> = {
  [PriceUnit.PerUnit]: "1개당",
  [PriceUnit.Per1KUnits]: "1천 개당",
  [PriceUnit.Per1MUnits]: "100만 개당",
};

export const ModelLastUsedQueryResult = z.array(
  z.object({
    modelId: z.string(),
    lastUsed: z.coerce.date(),
  }),
);
