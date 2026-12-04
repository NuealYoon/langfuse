import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle } from "@langfuse/icons";
import { useId } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Alert } from "@/src/components/design-system/Alert/Alert";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/src/components/ui/form";
import { Input } from "@/src/components/ui/input";

type DeleteProjectForm = {
  name: string;
};

export type DeleteProjectDialogProps = {
  confirmMessage: string;
  isPending: boolean;
  onSubmit: () => void;
  /** Set when the project receives this organization's AI Gateway traces. */
  gatewayOrganizationName?: string;
};

export function DeleteProjectDialog(props: DeleteProjectDialogProps) {
  const formId = useId();
  const formSchema = z.object({
    name: z.string().includes(props.confirmMessage, {
      message: `"${props.confirmMessage}"을(를) 적으세요`,
    }),
  });

  const form = useForm<DeleteProjectForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
    },
  });

  return (
    <Dialog
      title="프로젝트 지우기"
      actions={[
        {
          label: "프로젝트 지우기",
          type: "submit",
          form: formId,
          variant: "destructive",
          loading: props.isPending,
        },
      ]}
    >
      <Form {...form}>
        <form id={formId} onSubmit={form.handleSubmit(props.onSubmit)}>
          <Dialog.Body>
            {props.gatewayOrganizationName ? (
              <Alert variant="warning" icon={AlertTriangle}>
                <Alert.Title>AI Gateway가 꺼집니다</Alert.Title>
                <Alert.Description>
                  {`${props.gatewayOrganizationName}의 AI Gateway Trace를 받는 프로젝트입니다. 지우면 Trace를 받을 새 프로젝트를 고를 때까지 조직의 AI Gateway가 꺼집니다.`}
                </Alert.Description>
              </Alert>
            ) : null}
            <p>
              프로젝트가 클수록 지우는 데 오래 걸리고, 아주 크면 며칠이 걸릴 수
              있습니다. 생각보다 오래 걸리면 지원팀에 문의하세요.
            </p>
            <p>{`지우려면 입력 칸에 "${props.confirmMessage}"을(를) 적으세요`}</p>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder={props.confirmMessage} {...field} />
                  </FormControl>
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
