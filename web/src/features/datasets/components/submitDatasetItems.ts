import {
  reportTrpcErrorWithoutToast,
  type RouterInputs,
  type RouterOutputs,
} from "@/src/utils/api";

type CreateItemsInput = RouterInputs["datasets"]["createManyDatasetItems"];
type CreateItemsResult = RouterOutputs["datasets"]["createManyDatasetItems"];

export async function submitDatasetItems({
  owner,
  input,
  submit,
  onPendingChange,
  onSuccess,
  onError,
}: {
  owner: { pending: boolean };
  input: CreateItemsInput;
  submit: (input: CreateItemsInput) => Promise<CreateItemsResult>;
  onPendingChange: (pending: boolean) => void;
  onSuccess: () => void;
  onError: (message: string | null) => void;
}) {
  if (owner.pending) return;
  owner.pending = true;
  onPendingChange(true);
  onError(null);
  let succeeded = false;
  try {
    const result = await submit(input);
    if (result.success) {
      succeeded = true;
    } else {
      onError(
        `항목이 데이터셋 스키마와 맞지 않습니다. 오류: ${JSON.stringify(result.validationErrors, null, 2)}`,
      );
    }
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "데이터셋 문항을 추가하지 못했습니다. 다시 시도하세요.";
    onError(
      message.includes("Body exc")
        ? "자료가 최대 크기(4.5MB)를 넘습니다. 프로그램(API/SDK)으로 데이터셋 문항을 만드세요."
        : message,
    );
    reportTrpcErrorWithoutToast(error, "datasets");
  } finally {
    owner.pending = false;
    onPendingChange(false);
  }
  if (succeeded) onSuccess();
}
