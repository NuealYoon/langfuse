import { Button } from "@/src/components/ui/button";
import type * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { Input } from "@/src/components/ui/input";
import { organizationFormSchema } from "@/src/features/organizations/utils/organizationNameSchema";
import { Switch } from "@/src/components/design-system/Switch/Switch";
import { ExternalLink } from "@langfuse/icons";

export const NewOrganizationForm = ({
  isLangfuseCloud,
  onSubmit,
}: {
  isLangfuseCloud: boolean;
  onSubmit: (values: z.infer<typeof organizationFormSchema>) => Promise<void>;
}) => {
  const form = useForm({
    resolver: zodResolver(organizationFormSchema),
    defaultValues: {
      name: "",
      aiFeaturesEnabled: true,
    },
  });

  async function handleSubmit(values: z.infer<typeof organizationFormSchema>) {
    try {
      await onSubmit(values);
      form.reset();
    } catch (error) {
      form.setError("name", {
        message:
          error instanceof Error ? error.message : "조직을 만들지 못했습니다",
      });
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="space-y-3"
        data-testid="new-org-form"
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
            e.preventDefault();
            form.handleSubmit(handleSubmit)();
          }
        }}
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>조직 이름</FormLabel>
              <FormControl>
                <Input
                  placeholder="my-org"
                  {...field}
                  data-testid="new-org-name-input"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="aiFeaturesEnabled"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start justify-between gap-4 rounded-md border p-3">
              <div className="flex flex-col gap-1">
                <FormLabel>AI 기능 쓰기</FormLabel>
                <p className="text-muted-foreground text-sm">
                  {isLangfuseCloud
                    ? "관련된 프로젝트 데이터를 Langfuse 데이터 리전 안의 AWS Bedrock으로 보낼 수 있습니다. 보낸 데이터는 모델 훈련에 쓰지 않습니다."
                    : "관련된 프로젝트 데이터를 서버 관리자가 정한 모델 제공 업체로 보낼 수 있습니다."}{" "}
                  {isLangfuseCloud && (
                    <a
                      href="https://langfuse.com/security/ai-features"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary inline-flex items-center gap-1 hover:underline"
                    >
                      더 알아보기
                      <ExternalLink size="sm" />
                    </a>
                  )}
                </p>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-label="AI 기능 쓰기"
                />
              </FormControl>
            </FormItem>
          )}
        />
        <Button type="submit" loading={form.formState.isSubmitting}>
          새로 만들기
        </Button>
      </form>
    </Form>
  );
};
