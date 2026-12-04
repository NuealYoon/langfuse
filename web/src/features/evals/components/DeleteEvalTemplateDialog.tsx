/* eslint-disable no-nested-ternary, @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { ExternalLinkIcon } from "@langfuse/icons";
import Link from "next/link";
import { useState } from "react";

import { ConfirmDialog } from "@/src/components/ui/ConfirmDialog";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { api } from "@/src/utils/api";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";

type ReferencingEvaluator = {
  id: string;
  scoreName: string;
};

const EvaluatorLink = ({
  projectId,
  evaluator,
}: {
  projectId: string;
  evaluator: ReferencingEvaluator;
}) => (
  <Link
    href={`/project/${projectId}/evals/legacy?peek=${evaluator.id}`}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1 text-blue-600 hover:underline"
  >
    {evaluator.scoreName}
    <ExternalLinkIcon size="sm" />
  </Link>
);

/**
 * Confirm-then-delete dialog for an eval template. Rendered as a controlled
 * ConfirmDialog so callers can keep it a sibling of dropdown menus — a confirm
 * nested inside DropdownMenuContent unmounts when the menu closes (see the
 * overlay-lifecycle rule in web/AGENTS.md).
 */
export function DeleteEvalTemplateDialog({
  projectId,
  templateId,
  templateName,
  open,
  onOpenChange,
  onSuccess,
  initialUsageCount,
}: {
  projectId: string;
  templateId: string;
  templateName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Called after successful deletion; the caller owns follow-up side effects
  // like analytics, redirects, or extra cache invalidation.
  onSuccess?: () => void;
  // Usage count from already-loaded table data; lets the blocked state render
  // instantly while the usage query is in flight.
  initialUsageCount?: number;
}) {
  const utils = api.useUtils();
  const [confirmationInput, setConfirmationInput] = useState("");

  const templateMutation = api.evals.deleteEvalTemplate.useMutation({
    onSuccess: () => {
      showSuccessToast({
        operation: "evaluator.delete",
        title: "평가자를 지웠습니다",
        description: `평가자 "${templateName}" 항목을 지웠습니다.`,
      });
      utils.evals.invalidate();
    },
    onError: (error) =>
      showErrorToast(
        "평가자를 지우지 못했습니다",
        error.message,
        classifyTrpcToastError(error, "evaluator.delete"),
      ),
  });

  // Once deletion starts, the usage query must go inactive so post-delete
  // invalidation does not refetch it and surface a NOT_FOUND.
  const usage = api.evals.evalTemplateUsage.useQuery(
    { projectId, evalTemplateId: templateId },
    {
      enabled:
        open && !templateMutation.isPending && !templateMutation.isSuccess,
    },
  );
  const referencingEvaluators = usage.data;
  const usageCount = referencingEvaluators?.length ?? initialUsageCount ?? 0;
  const isBlocked = usageCount > 0;

  const handleOpenChange = (nextOpen: boolean) => {
    // Reset the type-to-confirm input on close so the confirmation must be
    // re-typed each time.
    if (!nextOpen) setConfirmationInput("");
    onOpenChange(nextOpen);
  };

  const handleConfirm = async () => {
    try {
      await templateMutation.mutateAsync({
        evalTemplateId: templateId,
        projectId,
      });
    } catch {
      // Surfaced via the mutation's onError toast.
      return;
    }
    handleOpenChange(false);
    onSuccess?.();
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={handleOpenChange}
      size="lg"
      title={isBlocked ? "지울 수 없습니다" : "확인해 주세요"}
      description={
        isBlocked
          ? `실행 중인 평가자 ${usageCount}개가 이 평가자를 쓰고 있습니다. 실행 중인 평가자를 먼저 지우세요.`
          : "되돌릴 수 없습니다. 이 평가자의 모든 버전을 완전히 지웁니다. 이미 매긴 점수는 지우지 않습니다."
      }
      confirmLabel="평가자 지우기"
      loading={templateMutation.isPending}
      confirmDisabled={isBlocked || confirmationInput !== templateName}
      onConfirm={handleConfirm}
    >
      {isBlocked ? (
        referencingEvaluators && referencingEvaluators.length > 0 ? (
          referencingEvaluators.length === 1 ? (
            <div className="text-sm">
              <EvaluatorLink
                projectId={projectId}
                evaluator={referencingEvaluators[0]}
              />
            </div>
          ) : (
            <ul className="max-h-40 list-inside list-disc overflow-y-auto text-sm">
              {referencingEvaluators.map((evaluator) => (
                <li key={evaluator.id}>
                  <EvaluatorLink projectId={projectId} evaluator={evaluator} />
                </li>
              ))}
            </ul>
          )
        ) : null
      ) : (
        <div className="grid w-full gap-1.5">
          <Label htmlFor="delete-evaluator-confirmation">
            확인하려면 &quot;{templateName}&quot;을(를) 입력하세요
          </Label>
          <Input
            id="delete-evaluator-confirmation"
            value={confirmationInput}
            onChange={(e) => setConfirmationInput(e.target.value)}
          />
        </div>
      )}
    </ConfirmDialog>
  );
}
