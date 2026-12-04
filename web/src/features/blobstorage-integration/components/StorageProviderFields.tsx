/* eslint-disable no-nested-ternary */
import { type UseFormSetValue, useWatch } from "react-hook-form";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { Input } from "@/src/components/ui/input";
import { PasswordInput } from "@/src/components/design-system/PasswordInput/PasswordInput";
import { SelectInput } from "@/src/components/design-system/SelectInput/SelectInput";
import { Switch } from "@/src/components/design-system/Switch/Switch";
import {
  BlobStorageIntegrationType,
  GCS_USE_DEFAULT_CREDENTIALS,
  STORAGE_ROLE_WRITE_ACTIONS,
  StorageIntegrationAuthType,
} from "@langfuse/shared";
import { RoleAuthSetupSection } from "@/src/ee/features/storage-role-auth/components/RoleAuthSetupSection";
import { RoleAuthSetupInstructions } from "@/src/ee/features/storage-role-auth/components/RoleAuthSetupInstructions";
import { useLangfuseCloudRegion } from "@/src/features/organizations/hooks";
import {
  type BlobStorageFormControl,
  type BlobStorageFormValues,
} from "@/src/features/blobstorage-integration/components/formValues";
import { type RevealableExternalId } from "@/src/ee/features/storage-role-auth/components/types";

const ROLE_AUTH_SETUP_DESCRIPTION =
  "Langfuse의 교차 계정 역할이 이 외부 ID로 내 역할을 맡을 수 있게 하고, 그 역할에 내보낼 경로의 쓰기 권한을 주세요. 버킷이 SSE-KMS를 쓰면 키에 대한 kms:GenerateDataKey와 kms:Decrypt 권한도 주세요.";

const ROLE_AUTH_UPGRADE_MESSAGE =
  "지금 요금제에는 IAM 역할 인증이 없습니다. 쓰려면 Enterprise로 올리세요.";

// Provider selection plus the connection fields whose labels and visibility
// depend on it: bucket/container, endpoint, region, path style, credentials,
// and prefix.
export const StorageProviderFields = ({
  control,
  setValue,
  crossAccountRoleArn,
  roleAuthRequiresUpgrade,
  externalId,
}: {
  control: BlobStorageFormControl;
  setValue: UseFormSetValue<BlobStorageFormValues>;
  crossAccountRoleArn: string | null;
  roleAuthRequiresUpgrade: boolean;
  externalId: RevealableExternalId;
}) => {
  const { isLangfuseCloud } = useLangfuseCloudRegion();
  // Check if this is a self-hosted instance (no cloud region set)
  const isSelfHosted = !isLangfuseCloud;
  const integrationType =
    useWatch({ control, name: "type" }) ?? BlobStorageIntegrationType.S3;
  const isGcs = integrationType === "GOOGLE_CLOUD_STORAGE";
  const secretAccessKey = useWatch({ control, name: "secretAccessKey" });
  const isGcsDefaultCredentials =
    isGcs && secretAccessKey === GCS_USE_DEFAULT_CREDENTIALS;
  const authType = useWatch({ control, name: "authType" });
  const usesRole = authType === StorageIntegrationAuthType.ROLE_ARN;
  // An integration that already uses a role keeps the option visible even if
  // the deployment no longer offers it, so it can be switched to access keys.
  // Plans without IAM role auth see the option disabled.
  const showAuthTypeSelect =
    integrationType === BlobStorageIntegrationType.S3 &&
    (Boolean(crossAccountRoleArn) || roleAuthRequiresUpgrade || usesRole);
  const isRoleOptionLocked = roleAuthRequiresUpgrade && !usesRole;
  const [roleArn, bucketName, prefix] = useWatch({
    control,
    name: ["roleArn", "bucketName", "prefix"],
  });

  return (
    <>
      <FormField
        control={control}
        name="type"
        render={({ field }) => (
          <FormItem>
            <FormLabel>저장소 제공 업체</FormLabel>
            <FormControl>
              <SelectInput
                value={field.value}
                onValueChange={(value) => {
                  // A GCS key (or the ADC sentinel) is not an S3/Azure secret,
                  // and vice versa.
                  if ((value === "GOOGLE_CLOUD_STORAGE") !== isGcs) {
                    setValue("secretAccessKey", "", { shouldDirty: true });
                  }
                  if (value !== BlobStorageIntegrationType.S3) {
                    setValue(
                      "authType",
                      StorageIntegrationAuthType.ACCESS_KEYS,
                      {
                        shouldDirty: true,
                      },
                    );
                  }
                  field.onChange(value);
                }}
                placeholder="제공 업체 고르기"
                options={[
                  { value: BlobStorageIntegrationType.S3, label: "Amazon S3" },
                  {
                    value: BlobStorageIntegrationType.S3_COMPATIBLE,
                    label: "S3 호환 저장소",
                  },
                  {
                    value: BlobStorageIntegrationType.AZURE_BLOB_STORAGE,
                    label: "Azure Blob Storage",
                  },
                  {
                    value: BlobStorageIntegrationType.GOOGLE_CLOUD_STORAGE,
                    label: "Google Cloud Storage",
                  },
                ]}
              />
            </FormControl>
            <FormDescription>
              클라우드 저장소 제공 업체를 고르세요
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="bucketName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              {integrationType === "AZURE_BLOB_STORAGE"
                ? "컨테이너 이름"
                : "버킷 이름"}
            </FormLabel>
            <FormControl>
              <Input {...field} />
            </FormControl>
            <FormDescription>
              {integrationType === "AZURE_BLOB_STORAGE"
                ? "Azure 컨테이너 이름(3~63자, 영어 소문자 · 숫자 · 하이픈만)"
                : isGcsDefaultCredentials
                  ? "GCS 버킷 이름입니다. 기본 인증 정보를 쓰려면 LANGFUSE_BLOB_STORAGE_GCS_ALLOWED_BUCKETS에 있어야 합니다"
                  : isGcs
                    ? "GCS 버킷 이름"
                    : "S3 버킷 이름"}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Endpoint URL field - Only shown for S3-compatible and Azure */}
      {integrationType !== "S3" && !isGcs && (
        <FormField
          control={control}
          name="endpoint"
          render={({ field }) => (
            <FormItem>
              <FormLabel>엔드포인트 URL</FormLabel>
              <FormControl>
                <Input {...field} value={field.value || ""} />
              </FormControl>
              <FormDescription>
                {integrationType === "AZURE_BLOB_STORAGE"
                  ? "Azure Blob Storage 엔드포인트 URL(예: https://accountname.blob.core.windows.net)"
                  : "S3 호환 엔드포인트 URL(예: https://play.min.io)"}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {/* Region field - Only shown for Amazon S3 or compatible storage */}
      {integrationType !== "AZURE_BLOB_STORAGE" && !isGcs && (
        <FormField
          control={control}
          name="region"
          render={({ field }) => (
            <FormItem>
              <FormLabel>리전</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>
                {integrationType === "S3"
                  ? "AWS 리전(예: us-east-1)"
                  : "S3 호환 저장소의 리전(예: europe-west1, auto)"}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {/* Force Path Style switch - Only shown for S3-compatible */}
      {integrationType === "S3_COMPATIBLE" && (
        <FormField
          control={control}
          name="forcePathStyle"
          render={({ field }) => (
            <FormItem>
              <FormLabel>경로 방식 강제</FormLabel>
              <FormControl>
                <div className="mt-1 ml-4">
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </div>
              </FormControl>
              <FormDescription>
                MinIO 같은 일부 S3 호환 저장소에서 켜세요
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {/* GCS credentials: service account JSON key, or (self-hosted) default
          credentials, mirroring the Vertex AI LLM connection form. */}
      {isGcs && isSelfHosted && (
        <FormField
          control={control}
          name="secretAccessKey"
          render={({ field }) => (
            <FormItem>
              <span className="flex">
                <span className="flex-1">
                  <FormLabel>기본 인증 정보(ADC) 쓰기</FormLabel>
                  <FormDescription>
                    서비스 계정 키 대신 이 서버의 GCP 계정으로 씁니다. 버킷이
                    LANGFUSE_BLOB_STORAGE_GCS_ALLOWED_BUCKETS에 있어야 합니다.
                  </FormDescription>
                </span>
                <FormControl>
                  <Switch
                    checked={field.value === GCS_USE_DEFAULT_CREDENTIALS}
                    onCheckedChange={(checked) =>
                      field.onChange(checked ? GCS_USE_DEFAULT_CREDENTIALS : "")
                    }
                  />
                </FormControl>
              </span>
            </FormItem>
          )}
        />
      )}
      {isGcs && !isGcsDefaultCredentials && (
        <FormField
          control={control}
          name="secretAccessKey"
          render={({ field }) => (
            <FormItem>
              <FormLabel>GCP 서비스 계정 키(JSON)</FormLabel>
              <FormControl>
                <PasswordInput
                  placeholder='{"type": "service_account", ...}'
                  {...field}
                  value={field.value || ""}
                />
              </FormControl>
              <FormDescription>
                암호화해서 저장합니다. 비워 두면 저장된 키를 그대로 쓰지만,
                버킷을 바꿀 때는 다시 적어야 합니다. 키에 버킷 쓰기 권한이
                있어야 합니다.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {showAuthTypeSelect && (
        <FormField
          control={control}
          name="authType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>인증</FormLabel>
              <FormControl>
                <SelectInput
                  value={field.value ?? StorageIntegrationAuthType.ACCESS_KEYS}
                  onValueChange={field.onChange}
                  placeholder="인증 방법 고르기"
                  options={[
                    {
                      value: StorageIntegrationAuthType.ACCESS_KEYS,
                      label: "접근 키",
                    },
                    isRoleOptionLocked
                      ? {
                          value: StorageIntegrationAuthType.ROLE_ARN,
                          label: "IAM 역할",
                          disabled: true,
                          disabledReason: ROLE_AUTH_UPGRADE_MESSAGE,
                          badges: [{ text: "Enterprise", color: "outline" }],
                        }
                      : {
                          value: StorageIntegrationAuthType.ROLE_ARN,
                          label: "IAM 역할",
                        },
                  ]}
                />
              </FormControl>
              <FormDescription>
                {isRoleOptionLocked
                  ? ROLE_AUTH_UPGRADE_MESSAGE
                  : "내 AWS 계정의 IAM 역할을 쓰면 오래 쓰는 접근 키가 필요 없습니다"}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {usesRole && (
        <FormField
          control={control}
          name="roleArn"
          render={({ field }) => (
            <FormItem>
              <FormLabel>역할 ARN</FormLabel>
              <FormControl>
                <Input
                  placeholder="arn:aws:iam::123456789012:role/langfuse-export"
                  {...field}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormDescription>
                Langfuse가 버킷에 쓸 때 맡는 역할입니다
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
      {usesRole && crossAccountRoleArn ? (
        <div className="-mt-1">
          <RoleAuthSetupSection>
            <RoleAuthSetupInstructions
              crossAccountRoleArn={crossAccountRoleArn}
              externalId={externalId}
              roleArn={roleArn ?? ""}
              bucketName={bucketName.trim()}
              prefix={prefix?.trim()}
              actions={STORAGE_ROLE_WRITE_ACTIONS}
              description={ROLE_AUTH_SETUP_DESCRIPTION}
            />
          </RoleAuthSetupSection>
        </div>
      ) : null}

      {/* S3/Azure credentials */}
      {!isGcs && !usesRole && (
        <FormField
          control={control}
          name="accessKeyId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {integrationType === "AZURE_BLOB_STORAGE"
                  ? "저장소 계정 이름"
                  : integrationType === "S3"
                    ? "AWS 접근 키 ID"
                    : "접근 키 ID"}
                {/* Show optional indicator for S3 types on self-hosted instances with entitlement */}
                {isSelfHosted && integrationType === "S3" && (
                  <span className="text-muted-foreground"> (선택)</span>
                )}
              </FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>
                {integrationType === "AZURE_BLOB_STORAGE"
                  ? "Azure 저장소 계정의 이름"
                  : integrationType === "S3"
                    ? isSelfHosted
                      ? "AWS IAM 사용자의 접근 키 ID입니다. 비워 두면 서버의 인증 정보(IAM 역할, 인스턴스 프로필 등)를 씁니다"
                      : "AWS IAM 사용자의 접근 키 ID"
                    : "S3 호환 저장소의 접근 키"}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {!isGcs && !usesRole && (
        <FormField
          control={control}
          name="secretAccessKey"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {integrationType === "AZURE_BLOB_STORAGE"
                  ? "저장소 계정 키"
                  : integrationType === "S3"
                    ? "AWS 비밀 접근 키"
                    : "비밀 접근 키"}
                {/* Show optional indicator for S3 types on self-hosted instances with entitlement */}
                {isSelfHosted && integrationType === "S3" && (
                  <span className="text-muted-foreground"> (선택)</span>
                )}
              </FormLabel>
              <FormControl>
                <PasswordInput
                  placeholder="********************"
                  {...field}
                  value={field.value || ""}
                />
              </FormControl>
              <FormDescription>
                {integrationType === "AZURE_BLOB_STORAGE"
                  ? "Azure 저장소 계정의 접근 키"
                  : integrationType === "S3"
                    ? isSelfHosted
                      ? "AWS IAM 사용자의 비밀 접근 키입니다. 비워 두면 서버의 인증 정보(IAM 역할, 인스턴스 프로필 등)를 씁니다"
                      : "AWS IAM 사용자의 비밀 접근 키"
                    : "S3 호환 저장소의 비밀 키"}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      <FormField
        control={control}
        name="prefix"
        render={({ field }) => (
          <FormItem>
            <FormLabel>내보낼 경로 앞부분</FormLabel>
            <FormControl>
              <Input {...field} />
            </FormControl>
            <FormDescription>
              {integrationType === "AZURE_BLOB_STORAGE"
                ? 'Azure 컨테이너 안에서 내보낸 파일을 둘 경로(선택, 예: "langfuse-exports/")'
                : integrationType === "S3"
                  ? 'S3 버킷 안에서 내보낸 파일을 둘 경로(선택, 예: "langfuse-exports/")'
                  : '내보낸 파일을 둘 경로(선택, 예: "langfuse-exports/")'}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};
