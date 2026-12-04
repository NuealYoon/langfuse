/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
} from "@/src/components/ui/dialog";
import { Input } from "@/src/components/ui/input";
import { Button } from "@/src/components/ui/button";
import { api } from "@/src/utils/api";
import { UsageDetailsEditor } from "./UsageDetailsEditor";
import { StringMapEditor } from "./StringMapEditor";
import { MatchedModelCard } from "./MatchedModelCard";
import { MatchedTierCard } from "./MatchedTierCard";
import { NoMatchDisplay } from "./NoMatchDisplay";
import { CheckCircle, SquareArrowOutUpRight } from "@langfuse/icons";
import { Spinner } from "@/src/components/design-system/Spinner/Spinner";

const validStringMap = (entries: Array<[string, string]>) =>
  Object.fromEntries(entries.filter(([key]) => key.trim().length > 0));

export function TestModelMatchDialogContent({
  projectId,
  open,
  onClose,
}: {
  projectId: string;
  open: boolean;
  onClose: () => void;
}) {
  const [modelName, setModelName] = useState("");
  const [usageDetails, setUsageDetails] = useState<Record<string, number>>({});
  const [modelParameterEntries, setModelParameterEntries] = useState<
    Array<[string, string]>
  >([]);
  const [metadataEntries, setMetadataEntries] = useState<
    Array<[string, string]>
  >([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const modelParameters = validStringMap(modelParameterEntries);
  const metadata = validStringMap(metadataEntries);

  // Query for match result - only enabled after submit
  const { data, isLoading, error, refetch } = api.models.testMatch.useQuery(
    {
      projectId,
      modelName,
      usageDetails,
      modelParameters,
      metadata,
    },
    {
      enabled: false, // Manual trigger only
    },
  );

  // Handle form submission
  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (modelName.trim()) {
      setHasSubmitted(true);
      refetch();
    }
  };

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setModelName("");
      setUsageDetails({});
      setModelParameterEntries([]);
      setMetadataEntries([]);
      setHasSubmitted(false);
    }
  }, [open]);

  return (
    <DialogContent size="lg" className="min-h-[62vh] overflow-y-auto">
      <form onSubmit={handleSubmit} className="flex flex-1 flex-col">
        <DialogHeader>
          <DialogTitle>모델 맞춤 시험</DialogTitle>
          <DialogDescription className="mt-1">
            보낸 데이터가 어떤 모델과 가격 단계에 맞는지 시험합니다.
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="grid grid-cols-[1fr_1px_1fr] gap-6">
          {/* Left Column: Input Form */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              {/* Model Name Input */}
              <div className="space-y-2">
                <div className="text-sm font-bold">모델 이름 *</div>
                <div className="text-muted-foreground text-sm">
                  generation에 적힌 모델 이름입니다.
                </div>
                <Input
                  placeholder="예: gpt-4-turbo"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value.trim())}
                  autoFocus
                  required
                />
              </div>

              {/* Usage Details Editor */}
              <UsageDetailsEditor
                usageDetails={usageDetails}
                onChange={setUsageDetails}
              />

              <StringMapEditor
                title="모델 설정값"
                description="가격 단계의 조건에 쓰는 맨 위 단계의 모델 설정값을 추가하세요."
                entries={modelParameterEntries}
                onChange={setModelParameterEntries}
              />

              <StringMapEditor
                title="덧붙인 정보"
                description="가격 단계의 조건에 쓰는 맨 위 단계의 덧붙인 정보를 추가하세요."
                entries={metadataEntries}
                onChange={setMetadataEntries}
              />
            </div>

            {/* Buttons at bottom of left column */}
            <div className="flex gap-2 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                닫기
              </Button>
              <Button
                type="submit"
                disabled={!modelName.trim() || isLoading}
                className="flex-1"
              >
                맞춤 시험
              </Button>
            </div>
          </div>

          {/* Vertical Divider */}
          <div className="bg-border" />

          {/* Right Column: Results Panel */}
          <div className="flex flex-col justify-between">
            <div className="space-y-4 overflow-y-auto pb-4">
              {hasSubmitted && (
                <>
                  {isLoading && (
                    <div className="bg-muted/30 text-muted-foreground flex min-h-[300px] items-center justify-center gap-2 rounded-lg border p-6">
                      <Spinner size="md" />
                      <span>맞춤을 시험하는 중…</span>
                    </div>
                  )}

                  {error && (
                    <div className="border-destructive/50 bg-destructive/5 text-destructive rounded-lg border p-4 text-sm">
                      오류: {error.message}
                    </div>
                  )}

                  {!isLoading &&
                    !error &&
                    data &&
                    (data.matched ? (
                      <>
                        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-2.5 dark:border-green-900 dark:bg-green-950">
                          <CheckCircle
                            size="base"
                            __rawClassName="text-green-600 dark:text-green-400"
                          />
                          <span className="text-sm font-bold text-green-900 dark:text-green-100">
                            맞는 것을 찾았습니다
                          </span>
                        </div>
                        <MatchedModelCard model={data.model} />
                        <MatchedTierCard tier={data.matchedTier} />
                      </>
                    ) : (
                      <NoMatchDisplay modelName={modelName} />
                    ))}
                </>
              )}
            </div>

            {/* View Model Details button at bottom */}
            {hasSubmitted && !isLoading && !error && data?.matched && (
              <div className="border-t pt-4">
                <Button variant="outline" asChild className="w-full">
                  <Link
                    href={`/project/${projectId}/settings/models/${data.model.id}?pricingTier=${data.matchedTier.id}`}
                    target="_blank"
                  >
                    모델 자세히 보기
                    <SquareArrowOutUpRight
                      size="base"
                      color="default"
                      __rawClassName="ml-2"
                    />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </DialogBody>
      </form>
    </DialogContent>
  );
}
