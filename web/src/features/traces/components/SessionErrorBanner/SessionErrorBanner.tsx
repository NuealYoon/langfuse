import { Button } from "@/src/components/design-system/Button/Button";

export function SessionErrorBanner({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex shrink-0 items-center gap-3 border-b px-4 py-2">
      <span role="alert">
        Session을 볼 수 없습니다.{" "}
        <Button text="다시 시도" variant="text" onClick={onRetry} /> 하거나
        Trace로 바꾸세요.
      </span>
    </div>
  );
}
