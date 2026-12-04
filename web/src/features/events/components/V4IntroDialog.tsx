/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogBody,
  DialogFooter,
  DialogTitle,
} from "@/src/components/ui/dialog";

export function V4IntroDialog({
  open,
  onConfirm,
  onDismiss,
}: {
  open: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onDismiss()}>
      {/* `[&>div:last-child]:hidden` suppresses DialogContent's floating close
          button; this dialog is dismissed through its footer action. The title
          below is an h2, so it is not caught by that selector. */}
      <DialogContent className="[&>div:last-child]:hidden">
        <DialogTitle className="sr-only">더 빨라진 Langfuse입니다</DialogTitle>
        <DialogBody>
          <img
            src="/assets/v4-beta-intro.jpg"
            alt="더 빨라진 Langfuse - 5배에서 165배까지 빨라진 비교 그림"
            className="w-full rounded-md"
          />
          <ul className="flex flex-col gap-3">
            <li className="text-muted-foreground text-sm">
              <span className="text-foreground block font-bold">
                더 빨라진 Langfuse입니다
              </span>{" "}
              자료 구조를 Trace 대신 Observation 중심으로 다시 만들어 그래프,
              필터, API가 훨씬 빨라졌습니다.
            </li>
            <li className="text-muted-foreground text-sm">
              <span className="text-foreground block font-bold">
                새 Observation 표
              </span>{" "}
              Trace는 그대로 있습니다. 이제 처음에는 모든 Observation이
              보입니다. 맨 위 Trace만 보려면 이 필터를 거세요:{" "}
              <span className="font-bold">맨 위 Observation &rarr; True</span>
            </li>
            <li className="text-muted-foreground text-sm">
              <span className="text-foreground block font-bold">
                새 저장한 보기
              </span>{" "}
              표 필터를 조직 전체의 저장한 보기로 저장하면 팀 모두가 같은
              화면에서 시작합니다.{" "}
              <a
                href="https://langfuse.com/faq/all/explore-observations-in-v4"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-bold hover:underline"
              >
                잘 쓰는 법 &rarr;
              </a>
            </li>
          </ul>
          <div className="mt-3 rounded-md border border-yellow-300 bg-yellow-50 p-3 text-sm dark:border-yellow-700 dark:bg-yellow-950">
            <p className="text-yellow-900 dark:text-yellow-200">
              <span className="font-bold">Trace를 바로 보고 싶다면</span> SDK를
              최신 버전으로 올리세요. 옛 SDK도 되지만 Trace가 보이기까지 약 10분
              걸릴 수 있습니다.{" "}
              <a
                href="https://langfuse.com/docs/observability/sdk/upgrade-path"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold underline hover:no-underline"
              >
                올리는 법 &rarr;
              </a>
            </p>
          </div>
        </DialogBody>
        <DialogFooter className="items-center sm:justify-between">
          <a
            href="https://langfuse.com/docs/v4"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary text-sm font-bold hover:underline"
          >
            v4 문서 읽기 &rarr;
          </a>
          <Button onClick={onConfirm}>알겠습니다 &rarr;</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
