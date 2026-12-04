import { Button } from "@/src/components/design-system/Button/Button";

type PersonalEnablementWarningProps = {
  canOpenPersonalPreviews: boolean;
  onOpenPersonalPreviews: () => void;
};

export function PersonalEnablementWarning({
  canOpenPersonalPreviews,
  onOpenPersonalPreviews,
}: PersonalEnablementWarningProps) {
  if (!canOpenPersonalPreviews) {
    return (
      <p className="text-destructive text-xs">
        조직에 켜기 전에 내 미리 써 보기 설정에서 먼저 켜세요.
      </p>
    );
  }

  return (
    <p className="text-destructive text-xs">
      조직에 켜기 전에{" "}
      <Button
        variant="text"
        size="sm"
        text="내 미리 써 보기 설정"
        onClick={onOpenPersonalPreviews}
      />
      에서 먼저 켜세요.
    </p>
  );
}
