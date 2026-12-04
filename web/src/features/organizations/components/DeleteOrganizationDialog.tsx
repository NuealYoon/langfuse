import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/src/components/ui/form";
import { Input } from "@/src/components/ui/input";

export type DeleteOrganizationDialogProps = {
  confirmMessage: string;
  hasProjects: boolean;
  isPending: boolean;
  onConfirm: () => void | Promise<void>;
};

export function DeleteOrganizationDialog({
  confirmMessage,
  hasProjects,
  isPending,
  onConfirm,
}: DeleteOrganizationDialogProps) {
  const formId = useId();
  const formSchema = z.object({
    name: z.string().includes(confirmMessage, {
      message: `"${confirmMessage}"을(를) 적으세요`,
    }),
  });
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
    },
  });

  const onSubmit = () => {
    if (hasProjects) return;
    return onConfirm();
  };

  return (
    <Dialog
      title="조직 지우기"
      actions={[
        {
          label: "조직 지우기",
          type: "submit",
          form: formId,
          variant: "destructive",
          loading: isPending,
          disabled: hasProjects,
        },
      ]}
    >
      {hasProjects ? (
        <Dialog.Body>
          <p>
            프로젝트가 하나도 없어야 조직을 지울 수 있습니다. 먼저 모든
            프로젝트를 지우거나 옮기세요. 프로젝트를 지우는 데 몇 분 걸릴 수
            있습니다.
          </p>
        </Dialog.Body>
      ) : (
        <Form {...form}>
          <form id={formId} onSubmit={form.handleSubmit(onSubmit)}>
            <Dialog.Body>
              <p>{`지우려면 입력 칸에 "${confirmMessage}"을(를) 적으세요`}</p>
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder={confirmMessage} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </Dialog.Body>
          </form>
        </Form>
      )}
    </Dialog>
  );
}
