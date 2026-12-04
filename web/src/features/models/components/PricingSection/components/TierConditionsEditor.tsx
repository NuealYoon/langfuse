/* eslint-disable no-nested-ternary */
import { PlusCircle, Trash2 } from "@langfuse/icons";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Checkbox } from "@/src/components/design-system/Checkbox/Checkbox";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import type { FormUpsertModel } from "@/src/features/models/validation";
import type { PricingTierCondition } from "@langfuse/shared";

type TierConditionsEditorProps = {
  tierIndex: number;
  form: UseFormReturn<FormUpsertModel>;
};

export type { TierConditionsEditorProps };

export function TierConditionsEditor({
  tierIndex,
  form,
}: TierConditionsEditorProps) {
  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: `pricingTiers.${tierIndex}.conditions`,
  });

  const replaceCondition = (
    conditionIndex: number,
    condition: PricingTierCondition,
  ) => {
    update(conditionIndex, condition);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <FormLabel>조건</FormLabel>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() =>
            append({
              usageDetailPattern: "",
              operator: "gt",
              value: 0,
              caseSensitive: false,
            })
          }
        >
          <PlusCircle size="base" color="default" __rawClassName="mr-1" />
          조건 추가
        </Button>
      </div>

      {fields.length === 0 && (
        <div className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">
          <strong>주의:</strong> 기본이 아닌 단계에는 조건이 하나 이상 있어야
          합니다. 이대로는 저장할 수 없습니다.
        </div>
      )}

      {fields.map((condition, conditionIndex) => {
        const isUsageCondition = "usageDetailPattern" in condition;
        const source = isUsageCondition ? "usage_details" : condition.source;

        return (
          <div key={condition.id} className="space-y-3 rounded-lg border p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">
                조건 {conditionIndex + 1}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => remove(conditionIndex)}
              >
                <Trash2 size="base" color="default" />
              </Button>
            </div>

            <FormItem>
              <FormLabel>가져올 곳</FormLabel>
              <Select
                value={source}
                onValueChange={(nextSource) => {
                  if (nextSource === "usage_details") {
                    replaceCondition(conditionIndex, {
                      usageDetailPattern: "",
                      operator: "gt",
                      value: 0,
                      caseSensitive: false,
                    });
                  } else {
                    replaceCondition(conditionIndex, {
                      source: nextSource as "model_parameters" | "metadata",
                      key: "",
                      operator: "in",
                      values: [""],
                    });
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="usage_details">사용량 정보</SelectItem>
                  <SelectItem value="model_parameters">모델 설정값</SelectItem>
                  <SelectItem value="metadata">덧붙인 정보</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>

            <FormField
              control={form.control}
              name={`pricingTiers.${tierIndex}.conditions.${conditionIndex}.${isUsageCondition ? "usageDetailPattern" : "key"}`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {isUsageCondition
                      ? "사용량 정보 키 패턴(정규식)"
                      : "맨 위 단계의 키"}
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      value={field.value as string}
                      placeholder={
                        isUsageCondition
                          ? "^input"
                          : source === "model_parameters"
                            ? "service_tier"
                            : "model_provider"
                      }
                    />
                  </FormControl>
                  <FormDescription>
                    {isUsageCondition
                      ? "입력 Token이나 캐시된 Token처럼 패턴에 맞는 사용량을 더합니다."
                      : "키가 정확히 같아야 합니다. 안쪽 경로는 쓸 수 없습니다."}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Operator + Value */}
            <div className="grid grid-cols-2 gap-2">
              {isUsageCondition ? (
                <FormField
                  control={form.control}
                  name={`pricingTiers.${tierIndex}.conditions.${conditionIndex}.operator`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>비교 방법</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="gt">&gt; (초과)</SelectItem>
                          <SelectItem value="gte">&gt;= (이상)</SelectItem>
                          <SelectItem value="lt">&lt; (미만)</SelectItem>
                          <SelectItem value="lte">&lt;= (이하)</SelectItem>
                          <SelectItem value="eq">= (같음)</SelectItem>
                          <SelectItem value="neq">!= (다름)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : (
                <FormItem>
                  <FormLabel>비교 방법</FormLabel>
                  <Input disabled value="in (이 중 하나)" />
                </FormItem>
              )}

              <FormField
                control={form.control}
                name={`pricingTiers.${tierIndex}.conditions.${conditionIndex}.${isUsageCondition ? "value" : "values"}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{isUsageCondition ? "값" : "값 목록"}</FormLabel>
                    <FormControl>
                      <Input
                        type={isUsageCondition ? "number" : "text"}
                        {...field}
                        value={
                          !isUsageCondition
                            ? ((field.value as string[]) ?? []).join(", ")
                            : (field.value as string | number)
                        }
                        placeholder={
                          !isUsageCondition ? "fast, priority" : undefined
                        }
                        onChange={(e) =>
                          field.onChange(
                            isUsageCondition
                              ? parseFloat(e.target.value)
                              : e.target.value
                                  .split(",")
                                  .map((value) => value.trim()),
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage />
                    {!isUsageCondition && (
                      <FormDescription>
                        정확한 값을 쉼표로 나눠 적으세요. 이 단계의 다른
                        조건에도 모두 맞아야 합니다.
                      </FormDescription>
                    )}
                  </FormItem>
                )}
              />
            </div>

            {isUsageCondition && (
              <FormField
                control={form.control}
                name={`pricingTiers.${tierIndex}.conditions.${conditionIndex}.caseSensitive`}
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value ?? false}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel className="mt-0!">대소문자 구분</FormLabel>
                  </FormItem>
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
