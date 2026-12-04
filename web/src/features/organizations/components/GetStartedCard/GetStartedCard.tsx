import { BookOpen, MessageSquareText, PlusIcon } from "@langfuse/icons";
import Link from "next/link";
import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { createOrganizationRoute } from "@/src/features/setup/setupRoutes";

/** GetStartedCard points users without an organization to creating one or to the docs */
export const GetStartedCard = ({
  canCreateOrganizations,
}: {
  canCreateOrganizations: boolean;
}) => (
  <Card>
    <CardHeader>
      <CardTitle data-testid="create-new-project-title">시작하기</CardTitle>
    </CardHeader>
    <CardContent>
      <CardDescription>
        {canCreateOrganizations
          ? "조직을 만들어 시작하세요. 또는 조직 관리자에게 초대해 달라고 하세요."
          : "Langfuse를 시작하려면 조직에 초대를 받아야 합니다."}
      </CardDescription>
    </CardContent>
    <CardFooter className="flex gap-4">
      {canCreateOrganizations && (
        <Button data-testid="create-project-btn" asChild>
          <Link href={createOrganizationRoute}>
            <PlusIcon size="base" __rawClassName="mr-2" aria-hidden="true" />
            새 조직
          </Link>
        </Button>
      )}
      <Button variant="secondary" asChild>
        <Link href="https://langfuse.com/docs" target="_blank">
          <BookOpen size="base" __rawClassName="mr-2" aria-hidden="true" />
          문서
        </Link>
      </Button>
      <Button variant="secondary" asChild>
        <Link href="https://langfuse.com/docs/ask-ai" target="_blank">
          <MessageSquareText
            size="base"
            __rawClassName="mr-2"
            aria-hidden="true"
          />
          AI에게 묻기
        </Link>
      </Button>
    </CardFooter>
  </Card>
);
