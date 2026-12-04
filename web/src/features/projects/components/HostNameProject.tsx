import { Card } from "@/src/components/ui/card";
import { CodeSection } from "@/src/components/design-system/CodeSection/CodeSection";
import Header from "@/src/components/layouts/header";
import { useUiCustomization } from "@/src/ee/features/ui-customization/useUiCustomization";
import { env } from "@/src/env.mjs";

export function HostNameProject() {
  const uiCustomization = useUiCustomization();
  const hostName = `${uiCustomization?.hostname ?? window.origin}${env.NEXT_PUBLIC_BASE_PATH ?? ""}`;
  return (
    <div>
      <Header title="서버 주소" />
      <Card className="mb-4 p-3">
        <div className="">
          <div className="mb-2 text-sm">
            Langfuse에 연결할 때 이 주소(hostname / baseurl)를 쓰세요.
          </div>
          <CodeSection variant="outline" content={hostName} />
        </div>
      </Card>
    </div>
  );
}
