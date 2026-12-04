import { zodResolver } from "@hookform/resolvers/zod";
import { type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { STORAGE_ROLE_READ_ACTIONS } from "@langfuse/shared";

import { PasswordInput } from "@/src/components/design-system/PasswordInput/PasswordInput";
import { SelectInput } from "@/src/components/design-system/SelectInput/SelectInput";
import { Switch } from "@/src/components/design-system/Switch/Switch";
import { Card } from "@/src/components/ui/card";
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
import { RoleAuthSetupSection } from "@/src/ee/features/storage-role-auth/components/RoleAuthSetupSection";
import { RoleAuthSetupInstructions } from "@/src/ee/features/storage-role-auth/components/RoleAuthSetupInstructions";
import { type RevealableExternalId } from "@/src/ee/features/storage-role-auth/components/types";
import {
  externalMediaStorageFormSchema,
  type ExternalMediaStorageFormValues,
} from "@/src/ee/features/external-media-storage/types";

const ROLE_AUTH_UPGRADE_MESSAGE =
  "지금 요금제에는 IAM 역할 인증이 없습니다. 쓰려면 Enterprise로 올리세요.";

export function ExternalMediaStorageForm({
  formId,
  initialValues,
  secretAccessKeyDisplay,
  crossAccountRoleArn,
  roleAuthRequiresUpgrade = false,
  externalId,
  onSubmit,
  renderActions,
}: {
  formId: string;
  initialValues: ExternalMediaStorageFormValues;
  secretAccessKeyDisplay: string | null | undefined;
  /** Null when this deployment or the organization does not offer IAM role auth. */
  crossAccountRoleArn: string | null;
  /** The deployment offers IAM role auth, but the organization is not entitled to it. */
  roleAuthRequiresUpgrade?: boolean;
  externalId: RevealableExternalId;
  onSubmit: (values: ExternalMediaStorageFormValues) => void;
  renderActions?: (state: { isDirty: boolean }) => ReactNode;
}) {
  const form = useForm({
    resolver: zodResolver(externalMediaStorageFormSchema),
    defaultValues: initialValues,
  });
  const type = useWatch({ control: form.control, name: "type" }) ?? "S3";
  const authType =
    useWatch({ control: form.control, name: "authType" }) ?? "ACCESS_KEYS";
  const [roleArn, bucketName, prefix] = useWatch({
    control: form.control,
    name: ["roleArn", "bucketName", "prefix"],
  });
  const usesRole = authType === "ROLE_ARN";
  // An integration that already uses a role keeps the option visible so it can
  // be switched to access keys. Organizations without IAM role auth see the
  // option disabled.
  const canChooseAuthType =
    type === "S3" &&
    (crossAccountRoleArn !== null || roleAuthRequiresUpgrade || usesRole);
  const isRoleOptionLocked = roleAuthRequiresUpgrade && !usesRole;

  return (
    <Form {...form}>
      <>
        <Card className="p-3">
          <form
            id={formId}
            className="space-y-4"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>저장소 제공 업체</FormLabel>
                  <FormControl>
                    <SelectInput
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);
                        if (value === "S3") {
                          form.setValue("endpoint", null);
                          form.setValue("forcePathStyle", false);
                        } else {
                          form.setValue("authType", "ACCESS_KEYS");
                        }
                      }}
                      placeholder="저장소 제공 업체 고르기"
                      options={[
                        {
                          value: "S3",
                          label: "Amazon S3",
                        },
                        {
                          value: "S3_COMPATIBLE",
                          label: "S3 호환 저장소",
                        },
                      ]}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {canChooseAuthType ? (
              <FormField
                control={form.control}
                name="authType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>인증</FormLabel>
                    <FormControl>
                      <SelectInput
                        value={field.value}
                        onValueChange={field.onChange}
                        placeholder="인증 방법 고르기"
                        options={[
                          { value: "ACCESS_KEYS", label: "접근 키" },
                          isRoleOptionLocked
                            ? {
                                value: "ROLE_ARN",
                                label: "IAM 역할",
                                disabled: true,
                                disabledReason: ROLE_AUTH_UPGRADE_MESSAGE,
                                badges: [
                                  { text: "Enterprise", color: "outline" },
                                ],
                              }
                            : { value: "ROLE_ARN", label: "IAM 역할" },
                        ]}
                      />
                    </FormControl>
                    <FormDescription>
                      {isRoleOptionLocked
                        ? ROLE_AUTH_UPGRADE_MESSAGE
                        : "IAM 역할을 쓰면 Langfuse가 접근 키를 저장하지 않고 내 AWS 계정의 역할을 맡습니다."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}

            <FormField
              control={form.control}
              name="bucketName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>버킷 이름</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormDescription>
                    미디어가 들어 있는 S3 버킷입니다.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {type === "S3_COMPATIBLE" ? (
              <>
                <FormField
                  control={form.control}
                  name="endpoint"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>엔드포인트 URL</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormDescription>
                        S3 호환 저장소의 엔드포인트입니다.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="forcePathStyle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>경로 방식 강제</FormLabel>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <FormDescription>
                        MinIO처럼 경로 방식 URL이 필요한 저장소에서 켜세요.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            ) : null}

            <FormField
              control={form.control}
              name="region"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>리전</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormDescription>
                    AWS 또는 S3 호환 저장소의 리전입니다.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {usesRole ? (
              <FormField
                control={form.control}
                name="roleArn"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>역할 ARN</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        placeholder="arn:aws:iam::123456789012:role/langfuse-media"
                      />
                    </FormControl>
                    <FormDescription>
                      내 AWS 계정에서 미디어를 읽을 수 있는 역할입니다.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}
            {usesRole && crossAccountRoleArn ? (
              <div className="-mt-2">
                <RoleAuthSetupSection>
                  <RoleAuthSetupInstructions
                    crossAccountRoleArn={crossAccountRoleArn}
                    externalId={externalId}
                    roleArn={roleArn ?? ""}
                    bucketName={bucketName.trim()}
                    prefix={prefix?.trim()}
                    actions={STORAGE_ROLE_READ_ACTIONS}
                    description="Langfuse의 교차 계정 역할이 이 외부 ID로 내 역할을 맡을 수 있게 하고, 그 역할에 버킷 읽기 권한을 주세요. 버킷이 SSE-KMS를 쓰면 키에 대한 kms:Decrypt 권한도 주세요."
                  />
                </RoleAuthSetupSection>
              </div>
            ) : null}
            {usesRole ? null : (
              <>
                <FormField
                  control={form.control}
                  name="accessKeyId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>접근 키 ID</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormDescription>
                        미디어를 읽는 데 쓰는 접근 키입니다.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="secretAccessKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>비밀 접근 키</FormLabel>
                      <FormControl>
                        <PasswordInput
                          {...field}
                          value={field.value ?? ""}
                          placeholder={
                            secretAccessKeyDisplay ?? "********************"
                          }
                        />
                      </FormControl>
                      <FormDescription>
                        비워 두면 저장된 비밀 키를 그대로 씁니다. 저장소 제공
                        업체, 버킷, 엔드포인트, 접근 키 ID를 바꿀 때는 다시
                        적어야 합니다.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}

            <FormField
              control={form.control}
              name="prefix"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    미디어 경로 앞부분{" "}
                    <span className="text-muted-foreground">(선택)</span>
                  </FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormDescription>
                    이 경로 안의 미디어만 불러옵니다. 예:
                    &quot;langfuse-media/&quot;
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Card>
        {renderActions ? (
          <div className="mt-3 flex justify-end gap-2">
            {renderActions({ isDirty: form.formState.isDirty })}
          </div>
        ) : null}
      </>
    </Form>
  );
}
