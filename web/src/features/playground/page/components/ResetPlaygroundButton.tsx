import { ListRestartIcon } from "@langfuse/icons";
import { useRouter } from "next/router";

import { Button } from "@/src/components/ui/button";
import { usePersistedWindowIds } from "@/src/features/playground/page/hooks/usePersistedWindowIds";

export const ResetPlaygroundButton: React.FC = () => {
  const router = useRouter();
  const { clearAllCache } = usePersistedWindowIds();

  const handleClick = () => {
    clearAllCache();
    router.reload();
  };

  return (
    <Button
      variant="outline"
      title="시험해 보기를 처음 상태로 되돌립니다"
      onClick={handleClick}
      className="gap-1"
    >
      <ListRestartIcon size="base" color="default" />
      <span className="hidden lg:inline">처음 상태로</span>
    </Button>
  );
};
