import { Card } from "@/src/components/ui/card";

export const NotFoundCard = ({
  itemType,
  singleLine = false,
}: {
  itemType: "trace" | "observation";
  singleLine?: boolean;
}) => {
  if (singleLine) {
    return (
      <Card className="flex h-full w-full items-center justify-start overflow-hidden rounded-sm px-2">
        <p
          className="text-muted-foreground truncate text-xs"
          title={`아직 처리하는 중이거나 지워진 ${itemType}입니다.`}
        >
          아직 처리하는 중이거나 지워진 {itemType}입니다.
        </p>
      </Card>
    );
  }

  return (
    <Card className="flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-sm p-3">
      <h2 className="mb-1.5 text-sm font-bold">찾을 수 없습니다</h2>
      <p className="text-muted-foreground max-w-xs text-center text-xs">
        아직 처리하는 중이거나 지워진 {itemType}입니다.
      </p>
    </Card>
  );
};
