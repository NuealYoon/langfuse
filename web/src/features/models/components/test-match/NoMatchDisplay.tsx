import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { AlertCircle } from "@langfuse/icons";

type NoMatchDisplayProps = {
  modelName: string;
};

export type { NoMatchDisplayProps };

export function NoMatchDisplay({ modelName }: NoMatchDisplayProps) {
  return (
    <Card className="border-destructive/50 bg-destructive/5">
      <CardHeader>
        <CardTitle className="text-destructive flex items-center gap-2 text-base">
          <AlertCircle size="lg" />
          맞는 것이 없습니다
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm">
          이 프로젝트에는 &quot;{modelName}&quot;에 맞는 모델 설정이 없습니다.
        </p>

        <div>
          <p className="mb-2 text-sm font-bold">이렇게 해 보세요:</p>
          <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
            <li>모델 이름의 철자를 확인하세요</li>
            <li>이미 있는 모델과 맞춤 패턴을 보세요</li>
            <li>모델 정의를 새로 만드세요</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
