import {
  BookOpen,
  KeyRound,
  PlusIcon,
  Settings,
  Waypoints,
} from "@langfuse/icons";

import { Button } from "@/src/components/design-system/Button/Button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Skeleton } from "@/src/components/ui/skeleton";
import { GATEWAY_OVERVIEW_DOCS_URL } from "@/src/features/ai-gateway/constants/gatewayDocsUrls";
import { createProjectRoute } from "@/src/features/setup/setupRoutes";
import { buildGatewayPagePath } from "@/src/features/ai-gateway/fns/gatewayUrls/buildGatewayPagePath";

export type OrganizationSettingsTileState =
  | "noProjects"
  | "noProjectAccess"
  | "gatewayLoading"
  | "gatewaySetupPending"
  | "gatewayNoKey"
  | "gatewayHasKey";

export type OrganizationSettingsTileProps = {
  orgId: string;
  orgName: string;
  state: OrganizationSettingsTileState;
};

/** OrganizationSettingsTile shows a member without projects their next step in the org */
export function OrganizationSettingsTile({
  orgId,
  orgName,
  state,
}: OrganizationSettingsTileProps) {
  const actions = tileActions(state, orgId);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          {isGatewayState(state) && (
            <Waypoints size="base" color="default" aria-hidden="true" />
          )}
          {isGatewayState(state) ? "AI Gateway" : "프로젝트 없음"}
        </CardTitle>
        <CardDescription>
          {state === "gatewayLoading" ? (
            <Skeleton className="h-5 w-2/3" />
          ) : (
            tileDescription(state, orgName)
          )}
        </CardDescription>
      </CardHeader>
      {actions !== null && <CardFooter className="gap-2">{actions}</CardFooter>}
    </Card>
  );
}

function isGatewayState(state: OrganizationSettingsTileState) {
  return state.startsWith("gateway");
}

function tileDescription(
  state: Exclude<OrganizationSettingsTileState, "gatewayLoading">,
  orgName: string,
) {
  switch (state) {
    case "noProjects":
      return "이 조직에는 아직 프로젝트가 없습니다.";
    case "noProjectAccess":
      return "이 조직에서 볼 수 있는 프로젝트가 없습니다.";
    case "gatewaySetupPending":
      return `${orgName}의 AI Gateway가 아직 준비되지 않았습니다. 관리자가 설정하고 있으니 나중에 다시 확인하세요.`;
    case "gatewayNoKey":
      return `${orgName}의 AI Gateway에 초대되었습니다. 팀의 AI 모델을 쓰려면 내 게이트웨이 키를 만드세요.`;
    case "gatewayHasKey":
      return `${orgName}의 AI Gateway를 쓸 수 있습니다. 게이트웨이 키를 관리하거나 쓸 수 있는 AI 모델을 보세요.`;
  }
}

function tileActions(state: OrganizationSettingsTileState, orgId: string) {
  const settingsButton = (
    <Button
      variant="secondary"
      href={`/organization/${orgId}/settings`}
      icon={Settings}
      text="조직 설정"
    />
  );
  const keysHref = buildGatewayPagePath(orgId, "api-keys");
  const docsButton = (
    <Button
      variant="secondary"
      href={GATEWAY_OVERVIEW_DOCS_URL}
      icon={BookOpen}
      text="AI Gateway란?"
    />
  );

  switch (state) {
    case "noProjects":
      return (
        <>
          <Button
            href={createProjectRoute(orgId)}
            icon={PlusIcon}
            text="새 프로젝트"
          />
          {settingsButton}
        </>
      );
    case "noProjectAccess":
      return settingsButton;
    case "gatewayLoading":
      return null;
    case "gatewaySetupPending":
      return docsButton;
    case "gatewayNoKey":
      return (
        <>
          <Button href={keysHref} icon={KeyRound} text="게이트웨이 키 만들기" />
          {docsButton}
        </>
      );
    case "gatewayHasKey":
      return (
        <>
          <Button
            variant="secondary"
            href={keysHref}
            icon={KeyRound}
            text="게이트웨이 키 관리"
          />
          <Button
            variant="secondary"
            href={buildGatewayPagePath(orgId, "models")}
            text="모델 보기"
          />
        </>
      );
  }
}
