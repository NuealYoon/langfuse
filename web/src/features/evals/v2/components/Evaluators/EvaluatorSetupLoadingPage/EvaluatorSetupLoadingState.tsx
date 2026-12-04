import { ArrowRight, FlaskConical, PanelRightClose } from "@langfuse/icons";

import { Button } from "@/src/components/ui/button";
import { Skeleton } from "@/src/components/ui/skeleton";

export function EvaluatorSetupLoadingState({
  mode,
}: {
  mode: "create" | "edit";
}) {
  const isCreating = mode === "create";

  return (
    <div className="@container flex min-h-0 flex-1 flex-col" aria-busy="true">
      <span className="sr-only" role="status">
        평가자를 불러오는 중
      </span>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto @3xl:grid @3xl:grid-cols-[minmax(0,3fr)_minmax(360px,2fr)] @3xl:overflow-hidden">
        <div className="shrink-0 p-6 @3xl:min-h-0 @3xl:overflow-hidden">
          <div className="flex gap-3">
            <div className="bg-primary text-primary-foreground flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold">
              1
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold">평가 방법 정하기</h2>
              <Skeleton className="mt-6 h-64 w-full" />
            </div>
          </div>

          <div className="mt-8 flex gap-3">
            <div className="bg-primary text-primary-foreground flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold">
              2
            </div>
            <div className="min-w-0 flex-1">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="mt-2 h-3 w-2/3 max-w-md" />
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          </div>
        </div>

        <aside className="flex shrink-0 flex-col overflow-hidden border-t @3xl:min-h-0 @3xl:border-t-0 @3xl:border-l">
          <div className="flex h-12 shrink-0 items-center justify-between border-b px-6">
            <div className="flex items-center gap-2">
              <FlaskConical size="base" />
              <h2 className="font-bold">표본 Observation으로 시험</h2>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled
              aria-label="시험 칸 접기"
            >
              <PanelRightClose size="base" color="default" />
            </Button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-hidden p-6">
            <section>
              <h3 className="text-sm font-bold">Observation 거르기</h3>
              <Skeleton className="mt-2 h-3 w-3/4" />
              <Skeleton className="mt-4 h-9 w-full" />
            </section>
            <section className="min-h-0">
              <h3 className="text-sm font-bold">조건에 맞는 Observation</h3>
              <Skeleton className="mt-2 h-3 w-2/3" />
              <Skeleton className="mt-4 h-40 w-full" />
            </section>
            <section>
              <h3 className="text-sm font-bold">평가자 시험</h3>
              <Skeleton className="mt-4 h-28 w-full" />
            </section>
          </div>
        </aside>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-2 border-t px-6 py-3">
        <Button type="button" variant="outline" disabled>
          닫기
        </Button>
        <Button type="button" disabled className="gap-1.5">
          {isCreating ? "평가자 만들기" : "바뀐 내용 저장"}
          {isCreating ? <ArrowRight size="base" aria-hidden="true" /> : null}
        </Button>
      </div>
    </div>
  );
}
