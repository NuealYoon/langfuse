import { Button } from "@/src/components/design-system/Button/Button";

type OrganizationFeaturePreviewIntroProps = {
  canOpenPersonalPreviews: boolean;
  onOpenPersonalPreviews: () => void;
};

export function OrganizationFeaturePreviewIntro({
  canOpenPersonalPreviews,
  onOpenPersonalPreviews,
}: OrganizationFeaturePreviewIntroProps) {
  return (
    <div className="flex flex-col gap-1">
      {canOpenPersonalPreviews ? (
        <p className="text-muted-foreground text-sm">
          {[
            <Button
              key="personal-previews"
              variant="text"
              text="나에게만 미리 써 보기를 켜려면 여기를 누르세요"
              onClick={onOpenPersonalPreviews}
            />,
            ". 아래 표는 조직 전체에 켜고 끕니다.",
          ]}
        </p>
      ) : null}
      <p className="text-muted-foreground text-sm">
        이 조직을 쓰는 모든 사람에게 미리 써 보기를 켭니다. 새 구성원에게도
        자동으로 적용됩니다.
      </p>
    </div>
  );
}
