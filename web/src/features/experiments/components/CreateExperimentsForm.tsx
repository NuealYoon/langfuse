/* eslint-disable no-nested-ternary, @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
/* eslint-disable @repo/no-null-render */
import React, { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { CheckIcon, Code2, Cog, Wand2 } from "@langfuse/icons";
import { DropdownIndicator } from "@/src/components/design-system/DropdownIndicator/DropdownIndicator";
import { api } from "@/src/utils/api";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/src/components/ui/card";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import {
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
} from "@/src/components/ui/dialog";
import {
  InputCommand,
  InputCommandEmpty,
  InputCommandGroup,
  InputCommandInput,
  InputCommandItem,
  InputCommandList,
} from "@/src/components/ui/input-command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/components/ui/popover";
import Link from "next/link";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { type CreateExperiment } from "@/src/features/experiments/types";
import { MultiStepExperimentForm } from "@/src/features/experiments/components/MultiStepExperimentForm";
import { RemoteExperimentUpsertForm } from "@/src/features/experiments/components/RemoteExperimentUpsertForm";
import { RemoteExperimentTriggerModal } from "@/src/features/experiments/components/RemoteExperimentTriggerModal";
import { useExperimentAccess } from "@/src/features/experiments/hooks/useExperimentAccess";
import { Skeleton } from "@/src/components/ui/skeleton";
import { cn } from "@/src/utils/tailwind";

export const CreateExperimentsForm = ({
  projectId,
  setFormOpen,
  defaultValues = {},
  promptDefault,
  handleExperimentSettled,
  handleExperimentSuccess,
  showSDKRunInfoPage = false,
}: {
  projectId: string;
  setFormOpen: (open: boolean) => void;
  defaultValues?: Partial<Pick<CreateExperiment, "promptId" | "datasetId">>;
  promptDefault?: {
    name: string;
    version: number;
  };
  handleExperimentSuccess?: (data?: {
    success: boolean;
    datasetId: string;
    runId: string;
    runName: string;
  }) => Promise<void>;
  handleExperimentSettled?: (data?: {
    success: boolean;
    datasetId: string;
    runId: string;
    runName: string;
  }) => Promise<void>;
  showSDKRunInfoPage?: boolean;
}) => {
  const capture = usePostHogClientCapture();
  const { isExperimentsBetaActive, isInitializing } = useExperimentAccess();
  const [showPromptForm, setShowPromptForm] = useState(false);
  const [showRemoteExperimentUpsertForm, setShowRemoteExperimentUpsertForm] =
    useState(false);
  const [
    showRemoteExperimentTriggerModal,
    setShowRemoteExperimentTriggerModal,
  ] = useState(false);
  const [datasetPopoverOpen, setDatasetPopoverOpen] = useState(false);

  const hasExperimentWriteAccess = useHasProjectAccess({
    projectId,
    scope: "promptExperiments:CUD",
  });
  const hasDatasetAccess = useHasProjectAccess({
    projectId,
    scope: "datasets:CUD",
  });
  const fixedDatasetId = defaultValues.datasetId;
  const [remoteExperimentDataset, setRemoteExperimentDataset] = useState<
    { id: string; name?: string } | undefined
  >(fixedDatasetId ? { id: fixedDatasetId } : undefined);
  const datasetId = fixedDatasetId ?? remoteExperimentDataset?.id;
  const remoteExperimentDatasets = api.datasets.allDatasetMeta.useQuery(
    { projectId },
    {
      enabled:
        showSDKRunInfoPage && !fixedDatasetId && hasExperimentWriteAccess,
      trpc: {
        context: {
          skipBatch: true,
        },
      },
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      staleTime: Infinity,
    },
  );
  const selectedRemoteExperimentDataset = remoteExperimentDatasets.data?.find(
    (dataset) => dataset.id === remoteExperimentDataset?.id,
  );

  const existingRemoteExperiment = api.datasets.getRemoteExperiment.useQuery(
    {
      projectId,
      datasetId: datasetId as string,
    },
    {
      enabled: !!datasetId,
    },
  );
  const isRemoteExperimentLoading =
    !!datasetId &&
    (existingRemoteExperiment.isLoading || existingRemoteExperiment.isFetching);
  const hasRemoteExperiment = !!existingRemoteExperiment.data;
  const isRemoteExperimentEnabled =
    existingRemoteExperiment.data?.enabled !== false;
  const webhookActionLabel = (() => {
    if (isRemoteExperimentLoading) {
      return "불러오는 중...";
    }
    if (hasRemoteExperiment) {
      return "돌리기";
    }
    return "설정하기";
  })();

  if (!hasExperimentWriteAccess) {
    return null;
  }

  if (
    existingRemoteExperiment.isLoading &&
    !!datasetId &&
    !showSDKRunInfoPage
  ) {
    return <Skeleton className="h-48 w-full" />;
  }

  if (
    showSDKRunInfoPage &&
    !showPromptForm &&
    !showRemoteExperimentUpsertForm &&
    !showRemoteExperimentTriggerModal
  ) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>평가 한 번 돌리기</DialogTitle>
          <DialogDescription>
            평가 한 번은 데이터셋으로 앱이나 프롬프트를 고친 판들을 시험해 보는
            것입니다. 평가 한 번에 대해 더 알아보려면{" "}
            <Link
              href="https://langfuse.com/docs/evaluation/dataset-runs/datasets"
              target="_blank"
              className="underline"
            >
              여기
            </Link>
            를 보세요.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="pb-8">
          <div className="mt-4 grid grid-cols-2 grid-rows-1 gap-2">
            <Card className="flex flex-1 flex-col">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Wand2 size="base" />
                  화면에서 하기
                </CardTitle>
                <CardDescription>
                  Langfuse 화면에서 프롬프트 하나와 모델 설정을 시험합니다.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-muted-foreground list-disc space-y-2 pl-4 text-sm">
                  <li>프롬프트 버전 견주기</li>
                  <li>모델 설정 견주기</li>
                  <li>코드가 필요 없음</li>
                </ul>
              </CardContent>
              <CardFooter className="mt-auto flex flex-row gap-2">
                <Button
                  className="w-full"
                  onClick={() => {
                    setShowPromptForm(true);
                    setShowRemoteExperimentUpsertForm(false);
                    setShowRemoteExperimentTriggerModal(false);
                  }}
                >
                  설정하기
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  asChild
                  onClick={() =>
                    capture("dataset_run:view_prompt_experiment_docs")
                  }
                >
                  <Link href="https://langfuse.com/docs/evaluation/dataset-runs/native-run">
                    문서 보기
                  </Link>
                </Button>
              </CardFooter>
            </Card>

            <Card className="flex flex-1 flex-col">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Code2 size="base" />
                  웹훅으로 하기
                </CardTitle>
                <CardDescription>
                  웹훅을 설정해 두면 Langfuse에서 바깥 서비스의 평가를 시작할 수
                  있습니다. 서비스는 고른 데이터셋과 실행 설정을 받아 평가를
                  돌리고, 결과를 Langfuse로 돌려보냅니다.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-muted-foreground list-disc space-y-2 pl-4 text-sm">
                  <li>우리 서비스에서 우리만의 채점 방식으로 평가하기</li>
                  <li>평가 결과는 Langfuse에 남기기</li>
                </ul>
                {!fixedDatasetId ? (
                  <div className="mt-4 space-y-2">
                    <div className="text-sm font-bold">데이터셋</div>
                    <Popover
                      open={datasetPopoverOpen}
                      onOpenChange={setDatasetPopoverOpen}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          // eslint-disable-next-line jsx-a11y/role-has-required-aria-props
                          role="combobox"
                          aria-expanded={datasetPopoverOpen}
                          disabled={
                            remoteExperimentDatasets.isPending ||
                            remoteExperimentDatasets.data?.length === 0
                          }
                          className="w-full justify-between gap-2 px-2 font-normal"
                        >
                          {remoteExperimentDatasets.isPending
                            ? "데이터셋을 불러오는 중"
                            : (selectedRemoteExperimentDataset?.name ??
                              remoteExperimentDataset?.name ??
                              "데이터셋을 고르세요")}
                          <DropdownIndicator />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-(--radix-popover-trigger-width) overflow-auto p-0"
                        align="start"
                      >
                        <InputCommand>
                          <InputCommandInput
                            placeholder="데이터셋 찾기..."
                            className="h-9"
                            variant="bottom"
                          />
                          <InputCommandList>
                            <InputCommandEmpty>
                              데이터셋이 없습니다.
                            </InputCommandEmpty>
                            <InputCommandGroup>
                              {remoteExperimentDatasets.data?.map((dataset) => (
                                <InputCommandItem
                                  key={dataset.id}
                                  value={dataset.name}
                                  onSelect={() => {
                                    setRemoteExperimentDataset({
                                      id: dataset.id,
                                      name: dataset.name,
                                    });
                                    setDatasetPopoverOpen(false);
                                  }}
                                >
                                  {dataset.name}
                                  <CheckIcon
                                    size="base"
                                    __rawClassName={cn(
                                      "ml-auto",
                                      dataset.id === datasetId
                                        ? "opacity-100"
                                        : "opacity-0",
                                    )}
                                  />
                                </InputCommandItem>
                              ))}
                            </InputCommandGroup>
                          </InputCommandList>
                        </InputCommand>
                      </PopoverContent>
                    </Popover>
                  </div>
                ) : null}
              </CardContent>
              <CardFooter className="mt-auto flex flex-row gap-2">
                {hasRemoteExperiment && !isRemoteExperimentLoading ? (
                  <div className="flex w-full items-start">
                    <Button
                      className="w-full rounded-r-none"
                      disabled={
                        !datasetId ||
                        !isRemoteExperimentEnabled ||
                        !hasDatasetAccess
                      }
                      title={
                        !hasDatasetAccess
                          ? "원격 평가를 실행할 권한이 없습니다"
                          : isRemoteExperimentEnabled
                            ? undefined
                            : "Webhook을 고쳐서 켜세요"
                      }
                      onClick={() => {
                        if (
                          !datasetId ||
                          !isRemoteExperimentEnabled ||
                          !hasDatasetAccess
                        )
                          return;
                        setShowRemoteExperimentTriggerModal(true);
                      }}
                    >
                      돌리기
                    </Button>
                    <Button
                      aria-label="원격 시작 설정 고치기"
                      className="rounded-l-none rounded-r-md border-l-2 px-2"
                      title="원격 시작 설정 고치기"
                      onClick={() => setShowRemoteExperimentUpsertForm(true)}
                    >
                      <Cog size="base" />
                    </Button>
                  </div>
                ) : (
                  <Button
                    className="w-full"
                    disabled={!datasetId || isRemoteExperimentLoading}
                    onClick={() => {
                      if (!datasetId || isRemoteExperimentLoading) return;
                      setShowRemoteExperimentUpsertForm(true);
                    }}
                  >
                    {webhookActionLabel}
                  </Button>
                )}
                <Button
                  className="w-full"
                  variant="outline"
                  asChild
                  onClick={() =>
                    capture("dataset_run:view_custom_experiment_docs")
                  }
                >
                  <Link
                    href="https://langfuse.com/docs/evaluation/dataset-runs/remote-run"
                    target="_blank"
                  >
                    문서 보기
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </DialogBody>
      </>
    );
  }

  if (
    showRemoteExperimentTriggerModal &&
    datasetId &&
    existingRemoteExperiment.data &&
    hasDatasetAccess
  ) {
    return (
      <RemoteExperimentTriggerModal
        projectId={projectId}
        datasetId={datasetId}
        remoteExperimentConfig={existingRemoteExperiment.data}
        setShowTriggerModal={setShowRemoteExperimentTriggerModal}
      />
    );
  }

  if (showRemoteExperimentUpsertForm && datasetId) {
    return (
      <RemoteExperimentUpsertForm
        projectId={projectId}
        datasetId={datasetId}
        existingRemoteExperiment={existingRemoteExperiment.data}
        setShowRemoteExperimentUpsertForm={setShowRemoteExperimentUpsertForm}
      />
    );
  }

  return (
    <MultiStepExperimentForm
      projectId={projectId}
      setFormOpen={setFormOpen}
      defaultValues={defaultValues}
      promptDefault={promptDefault}
      handleExperimentSettled={handleExperimentSettled}
      handleExperimentSuccess={handleExperimentSuccess}
      enableLegacyNameValidation={!isInitializing && !isExperimentsBetaActive}
      useV2Evaluators={!isInitializing && isExperimentsBetaActive}
    />
  );
};
