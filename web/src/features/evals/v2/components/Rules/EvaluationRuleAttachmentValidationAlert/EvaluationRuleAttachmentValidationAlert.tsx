import Link from "next/link";
import { AlertTriangle, X } from "@langfuse/icons";

import { Alert } from "@/src/components/design-system/Alert/Alert";

export function EvaluationRuleAttachmentValidationAlert({
  message,
  onDismiss,
  reviewHref,
  onReview,
}: {
  /** Why the attached rule needs a mapping review. */
  message: string;
  onDismiss: () => void;
  reviewHref: string;
  onReview?: () => void;
}) {
  return (
    <Alert variant="warning" actionPosition="top-right" icon={AlertTriangle}>
      <button
        type="button"
        className="absolute top-2.5 right-2.5 grid size-7 cursor-pointer place-items-center rounded-sm border-none bg-transparent"
        aria-label="확인 안내 닫기"
        onClick={onDismiss}
      >
        <X size="base" __rawClassName="stroke-current" aria-hidden="true" />
      </button>
      <Alert.Title>평가자의 변수 연결을 확인하세요</Alert.Title>
      <Alert.Description>
        <div className="flex flex-col items-start gap-1">
          <p>{message}</p>
          <Link
            href={reviewHref}
            className="font-bold underline underline-offset-2"
            onClick={onReview}
          >
            평가자가 데이터를 변수에 어떻게 연결하는지 보기
          </Link>
        </div>
      </Alert.Description>
    </Alert>
  );
}
