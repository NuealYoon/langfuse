/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import {
  SplashScreen,
  type ValueProposition,
} from "@/src/components/ui/SplashScreen";
import { ButtonWithIcon } from "@/src/components/ButtonWithIcon";
import { DialogTrigger } from "@/src/components/ui/dialog";
import { CreateDatasetDialogController } from "@/src/features/datasets/components/CreateDatasetDialogController";
import {
  Database,
  Beaker,
  Zap,
  Code,
  LockIcon,
  PlusIcon,
} from "@langfuse/icons";

export function DatasetsOnboarding({ projectId }: { projectId: string }) {
  const valuePropositions: ValueProposition[] = [
    {
      title: "꾸준히 고치기",
      description:
        "운영에서 나온 어려운 사례로 데이터셋을 만들어 앱을 고칩니다",
      icon: Zap,
    },
    {
      title: "배포 전에 시험하기",
      description: "새 버전을 운영에 올리기 전에 성능을 재어 봅니다",
      icon: Beaker,
    },
    {
      title: "정해진 문항으로 시험하기",
      description: "입력과 기대 답을 모아 평가를 실행합니다",
      icon: Database,
    },
    {
      title: "필요한 방식으로 쓰기",
      description:
        "API와 SDK로 데이터셋을 여러 일에 씁니다. 예: 추가 학습, 예시 보여 주기",
      icon: Code,
    },
  ];

  return (
    <SplashScreen
      title="데이터셋과 평가 실행 시작하기"
      description="데이터셋은 LLM 앱에 넣을 입력과 기대 답을 모은 것입니다. 데이터셋으로 평가를 실행하면 새 버전을 운영에 올리기 전에 시험할 수 있습니다."
      valuePropositions={valuePropositions}
      primaryAction={{
        label: "새 데이터셋",
        component: (
          <CreateDatasetDialogController
            projectId={projectId}
            target={{ type: "root" }}
          >
            {({ disabled, openDialog }) => (
              <DialogTrigger asChild>
                <ButtonWithIcon
                  size="lg"
                  disabled={disabled !== undefined}
                  onClick={openDialog}
                  variant="default"
                  icon={disabled === undefined ? PlusIcon : LockIcon}
                  text="새 데이터셋"
                />
              </DialogTrigger>
            )}
          </CreateDatasetDialogController>
        ),
      }}
      secondaryAction={{
        label: "더 알아보기",
        href: "https://langfuse.com/docs/datasets",
      }}
      videoSrc="https://static.langfuse.com/prod-assets/onboarding/datasets-overview-v1.mp4"
    />
  );
}
