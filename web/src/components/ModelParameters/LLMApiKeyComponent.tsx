import Link from "next/link";

import { Label } from "@/src/components/ui/label";
import { api } from "@/src/utils/api";
import { type UIModelParams } from "@langfuse/shared";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
export const LLMApiKeyComponent = (p: {
  projectId: string;
  modelParams: UIModelParams;
}) => {
  const hasAccess = useHasProjectAccess({
    projectId: p.projectId,
    scope: "llmApiKeys:read",
  });

  if (!hasAccess) {
    return (
      <div>
        <Label className="text-xs font-bold">API 키</Label>
        <p className="text-muted-foreground text-sm">
          LLM API 키는 Owner와 Admin 역할만 볼 수 있습니다.
        </p>
      </div>
    );
  }

  const apiKeys = api.llmApiKey.effective.useQuery({
    projectId: p.projectId,
  });

  if (apiKeys.isPending) {
    return (
      <div>
        <Label className="text-xs font-bold">API 키</Label>
        <p className="text-muted-foreground text-sm">불러오는 중…</p>
      </div>
    );
  }

  const modelProvider = p.modelParams.provider.value;
  const apiKey = apiKeys.data?.data.find((k) => k.provider === modelProvider);

  return (
    <div className="space-y-2 text-xs">
      <Label className="text-xs font-bold">API 키</Label>
      <div>
        {apiKey ? (
          <Link href={`/project/${p.projectId}/settings/llm-connections`}>
            <span className="bg-input mr-2 rounded-sm p-1 text-xs">
              {apiKey.displaySecretKey}
            </span>
          </Link>
        ) : undefined}
      </div>
    </div>
  );
};
