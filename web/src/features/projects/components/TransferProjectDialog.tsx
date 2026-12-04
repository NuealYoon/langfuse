import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "@/src/components/design-system/Alert/Alert";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { SelectInput } from "@/src/components/design-system/SelectInput/SelectInput";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { Input } from "@/src/components/ui/input";
import { TriangleAlert } from "@langfuse/icons";
import { useId } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

type TransferProjectDialogOrganization = {
  id: string;
  name: string;
};

export interface TransferProjectDialogProps {
  projectName: string;
  organizationName: string;
  organizations: TransferProjectDialogOrganization[];
  isPending: boolean;
  onConfirm: (organizationId: string) => void;
}

export function TransferProjectDialog({
  projectName,
  organizationName,
  organizations,
  isPending,
  onConfirm,
}: TransferProjectDialogProps) {
  const formId = useId();
  const confirmMessage = `${organizationName}/${projectName}`
    .replaceAll(" ", "-")
    .toLowerCase();
  const formSchema = z.object({
    name: z.string().includes(confirmMessage, {
      message: `"${confirmMessage}"을(를) 적으세요`,
    }),
    organizationId: z.string().min(1, {
      message: "조직을 고르세요",
    }),
  });
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      organizationId: "",
    },
  });

  return (
    <Dialog
      title="프로젝트 옮기기"
      actions={[
        {
          label: "프로젝트 옮기기",
          type: "submit",
          form: formId,
          variant: "destructive",
          loading: isPending,
          disabled: organizations.length === 0,
        },
      ]}
    >
      <Form {...form}>
        <form
          id={formId}
          onSubmit={form.handleSubmit(({ organizationId }) =>
            onConfirm(organizationId),
          )}
        >
          <Dialog.Body>
            <Alert variant="warning" icon={TriangleAlert}>
              <Alert.Title>주의</Alert.Title>
              <Alert.Description>
                프로젝트를 다른 조직으로 옮깁니다.
                <ul className="list-disc pl-4">
                  <li>
                    새 조직에 속하지 않은 구성원은 더는 프로젝트를 볼 수
                    없습니다.
                  </li>
                  <li>
                    API 키, 설정, 데이터가 그대로여서 프로젝트는 계속
                    동작합니다. 모든 기능(예: Trace 기록, Prompt 관리)을 멈춤
                    없이 쓸 수 있습니다.
                  </li>
                </ul>
              </Alert.Description>
            </Alert>
            <FormField
              control={form.control}
              name="organizationId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>새 조직 고르기</FormLabel>
                  <FormControl>
                    <SelectInput
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={isPending}
                      placeholder="조직 고르기"
                      emptyMessage="옮길 수 있는 조직이 없습니다. 프로젝트를 옮기려면 다른 조직의 소유자나 관리자여야 합니다."
                      options={organizations.map((organization) => ({
                        value: organization.id,
                        label: organization.name,
                      }))}
                    />
                  </FormControl>
                  <FormDescription>
                    내가 프로젝트를 만들 수 있는 다른 조직으로 이 프로젝트를
                    옮깁니다.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>확인</FormLabel>
                  <FormControl>
                    <Input placeholder={confirmMessage} {...field} />
                  </FormControl>
                  <FormDescription>
                    {`옮기려면 입력 칸에 "${confirmMessage}"을(를) 적으세요`}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </Dialog.Body>
        </form>
      </Form>
    </Dialog>
  );
}
