import Link from "next/link";
import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { env } from "@/src/env.mjs";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";

/** DemoOrganizationTile links to the public demo project */
export const DemoOrganizationTile = () => {
  const capture = usePostHogClientCapture();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Langfuse 시연 보기</CardTitle>
      </CardHeader>
      <CardContent>
        Langfuse 문서를 바탕으로 답하는 챗봇을 만들어 두었습니다. 질문해 보고
        Langfuse에 남는 Trace를 보세요.
      </CardContent>
      <CardFooter>
        <Button asChild variant="secondary">
          <Link
            href={`/project/${env.NEXT_PUBLIC_DEMO_PROJECT_ID}/traces`}
            onClick={() =>
              capture("organizations:demo_project_button_click", {
                location: "project_overview_demo_tile",
              })
            }
          >
            시연 프로젝트 보기
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};
