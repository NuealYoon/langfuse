/* eslint-disable @repo/no-abstracted-overlay-trigger, @typescript-eslint/no-deprecated, @typescript-eslint/no-use-before-define -- Legacy UI usage retained during migration to design-system components. */
import Header from "@/src/components/layouts/header";
import { Card } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { api, reportNonTrpcError } from "@/src/utils/api";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/src/components/ui/form";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";
import { useSession } from "next-auth/react";
import { signOutCleanly } from "@/src/features/auth/lib/signOut";
import { SettingsDangerZone } from "@/src/components/SettingsDangerZone";
import { StringNoHTML } from "@langfuse/shared";
import Link from "next/link";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";

const displayNameSchema = z.object({
  name: StringNoHTML.min(1, "이름을 적으세요").max(
    100,
    "이름은 100자까지 적을 수 있습니다",
  ),
});

function UpdateDisplayName() {
  const { data: session, update: updateSession } = useSession();
  const utils = api.useUtils();

  const form = useForm({
    resolver: zodResolver(displayNameSchema),
    defaultValues: {
      name: "",
    },
  });

  const updateDisplayName = api.userAccount.updateDisplayName.useMutation({
    onSuccess: async () => {
      await updateSession();
      await utils.invalidate();
      form.reset();
      showSuccessToast({
        operation: "account.display_name_update",
        title: "표시 이름을 고쳤습니다",
        description: "새 표시 이름을 저장했습니다.",
      });
    },
    onError: (error) => form.setError("name", { message: error.message }),
  });

  function onSubmit(values: z.infer<typeof displayNameSchema>) {
    updateDisplayName.mutate({ name: values.name });
  }

  return (
    <div>
      <Header title="표시 이름" />
      <Card className="p-3">
        {form.getValues().name !== "" ? (
          <p className="text-primary mb-4 text-sm">
            표시 이름을 &quot;{session?.user?.name ?? ""}&quot;에서 &quot;
            <b>{form.watch().name}</b>&quot;(으)로 바꿉니다.
          </p>
        ) : (
          <p className="text-primary mb-4 text-sm">
            지금 표시 이름은 &quot;<b>{session?.user?.name ?? ""}</b>
            &quot;입니다.
          </p>
        )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      placeholder={session?.user?.name ?? ""}
                      {...field}
                      className="flex-1"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              variant="secondary"
              type="submit"
              loading={updateDisplayName.isPending}
              disabled={form.getValues().name === ""}
              className="mt-4"
            >
              저장
            </Button>
          </form>
        </Form>
      </Card>
    </div>
  );
}

function DeleteAccountButton() {
  const { data: session } = useSession();
  const userEmail = session?.user?.email ?? "";

  const { data: canDeleteData } = api.userAccount.checkCanDelete.useQuery();
  const deleteAccount = api.userAccount.delete.useMutation();

  const formSchema = z.object({
    email: z.string().refine((val) => val === userEmail, {
      message: `이메일 주소를 적으세요: ${userEmail}`,
    }),
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  const canDelete = canDeleteData?.canDelete ?? false;
  const blockingOrganizations = canDeleteData?.blockingOrganizations ?? [];

  const onSubmit = async () => {
    if (!canDelete) return;
    try {
      await deleteAccount.mutateAsync();
      showSuccessToast({
        operation: "account.delete",
        title: "계정을 지웠습니다",
        description: "계정이 완전히 지워졌습니다.",
      });
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await signOutCleanly();
    } catch (error) {
      reportNonTrpcError(error, "account");
      showErrorToast(
        "계정을 지우지 못했습니다",
        error instanceof Error
          ? error.message
          : "예상하지 못한 오류가 났습니다",
        classifyTrpcToastError(error, "account.delete"),
      );
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="destructive-secondary">계정 지우기</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">계정 지우기</DialogTitle>
          <DialogDescription>
            {!canDelete && blockingOrganizations.length > 0 ? (
              <div>
                <p className="mb-2">
                  아래 조직의 마지막 소유자라서 계정을 지울 수 없습니다.
                </p>
                <ul className="list-inside list-disc space-y-1">
                  {blockingOrganizations.map((org) => (
                    <li key={org.id}>
                      <Link
                        href={`/organization/${org.id}/settings`}
                        className="text-primary hover:text-primary/80 font-bold underline"
                      >
                        {org.name}
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-2">
                  다른 소유자를 추가하거나 조직을 지운 다음 계정을 지우세요.
                </p>
              </div>
            ) : (
              `지우려면 입력 칸에 이메일 주소 "${userEmail}"을(를) 적으세요`
            )}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {canDelete && (
              <DialogBody>
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input placeholder={userEmail} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DialogBody>
            )}
            <DialogFooter>
              <Button
                type="submit"
                variant="destructive"
                loading={deleteAccount.isPending}
                disabled={!canDelete}
                className="w-full"
              >
                계정 지우기
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function SignOutAllSessionsButton() {
  const signOutAllSessions = api.userAccount.signOutAllSessions.useMutation();

  const onConfirm = async () => {
    try {
      await signOutAllSessions.mutateAsync();
      showSuccessToast({
        operation: "account.revoke_sessions",
        title: "모든 기기에서 로그아웃했습니다",
        description: "모든 로그인을 끊었습니다.",
      });
    } catch (error) {
      reportNonTrpcError(error, "account");
      showErrorToast(
        "모든 기기에서 로그아웃하지 못했습니다",
        error instanceof Error
          ? error.message
          : "예상하지 못한 오류가 났습니다",
        classifyTrpcToastError(error, "account.revoke_sessions"),
      );
      throw error;
    }

    // Sessions are already revoked server-side at this point, so a failure to
    // clear local state must not be reported as a failed revocation.
    try {
      await signOutCleanly();
    } catch (error) {
      reportNonTrpcError(error, "account");
    }
  };

  return (
    <ConfirmationDialogController
      title="모든 기기에서 로그아웃"
      text="이 기기와 로그인되어 있는 다른 모든 기기에서 로그아웃합니다. 다시 로그인해야 합니다."
      confirmLabel="모든 기기에서 로그아웃"
      variant="destructive"
      loading={signOutAllSessions.isPending}
      onConfirm={onConfirm}
    >
      {({ openDialog }) => (
        <Button variant="destructive-secondary" onClick={openDialog}>
          모든 기기에서 로그아웃
        </Button>
      )}
    </ConfirmationDialogController>
  );
}

type AccountSettingsPage = {
  title: string;
  slug: string;
  show?: boolean | (() => boolean);
  cmdKKeywords?: string[];
} & ({ content: React.ReactNode } | { href: string });

export function useAccountSettingsPages(): AccountSettingsPage[] {
  const { data: session } = useSession();
  const userEmail = session?.user?.email ?? "";

  return getAccountSettingsPages({ userEmail });
}

const getAccountSettingsPages = ({
  userEmail,
}: {
  userEmail: string;
}): AccountSettingsPage[] => [
  {
    title: "일반",
    slug: "index",
    cmdKKeywords: [
      "account",
      "user",
      "profile",
      "email",
      "password",
      "name",
      "display",
      "delete",
      "remove",
    ],
    content: (
      <div className="flex flex-col gap-6">
        <div>
          <Header title="이메일" />
          <Card className="p-3">
            <p className="text-primary text-sm">
              이메일 주소: <b>{userEmail}</b>
            </p>
          </Card>
        </div>
        <UpdateDisplayName />
        <div>
          <Header title="비밀번호" />
          <Card className="p-3">
            <p className="text-primary mb-4 text-sm">
              비밀번호를 바꾸려면 이메일로 일회용 코드를 보내 드립니다. 코드와
              새 비밀번호를 함께 적으세요.
            </p>
            <Button asChild variant="secondary">
              <Link href="/auth/reset-password">비밀번호 바꾸기</Link>
            </Button>
          </Card>
        </div>
        <SettingsDangerZone
          items={[
            {
              title: "모든 기기에서 로그아웃",
              description:
                "이 기기를 포함해 계정의 모든 로그인을 끊습니다. 다시 로그인해야 합니다.",
              button: <SignOutAllSessionsButton />,
            },
            {
              title: "계정 지우기",
              description:
                "어떤 조직의 마지막 소유자가 아니면 계정을 지울 수 있습니다. 마지막 소유자라면 먼저 다른 소유자를 추가하거나 조직과 모든 프로젝트를 지우세요.",
              button: <DeleteAccountButton />,
            },
          ]}
        />
      </div>
    ),
  },
];
