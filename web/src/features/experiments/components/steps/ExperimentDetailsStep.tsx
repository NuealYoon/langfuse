import React from "react";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { type ExperimentDetailsStepProps } from "@/src/features/experiments/types/stepProps";
import { StepHeader } from "@/src/features/experiments/components/shared/StepHeader";

export const ExperimentDetailsStep: React.FC<ExperimentDetailsStepProps> = ({
  formState,
}) => {
  const { form } = formState;
  return (
    <div className="space-y-6">
      <StepHeader
        title="평가 한 번의 정보"
        description="나중에 이 평가 한 번을 알아보고 찾을 수 있게 이름을 적고, 필요하면 설명도 적습니다."
      />

      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>평가 한 번의 이름</FormLabel>
            <FormControl>
              <Input
                {...field}
                placeholder="이름을 적으세요"
                className="w-full"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>설명 (적지 않아도 됨)</FormLabel>
            <FormControl>
              <Textarea
                {...field}
                placeholder="이 평가 한 번을 왜, 어떤 상황에서 돌리는지 적으세요"
                className="min-h-[100px] w-full"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
