import { Callout } from "@/src/components/design-system/Callout/Callout";
import { DismissController } from "@/src/components/DismissController";
import { Bot } from "@langfuse/icons";

const DOCS_HREF =
  "https://langfuse.com/docs/api-and-data-platform/features/agent-skill";

/**
 * Informational, dismissible banner that highlights Langfuse's support for AI
 * coding agents via the Agent Skill, MCP server, and CLI. Rendered on the
 * organization overview page.
 */
export function AgentToolsBanner() {
  return (
    <DismissController id="agent-tools-banner:v1" family="callouts">
      {({ onDismiss }) => (
        <div className="mb-4">
          <Callout
            variant="info"
            align="middle"
            actions={[{ type: "link", label: "더 알아보기", href: DOCS_HREF }]}
            onDismiss={onDismiss}
          >
            <div className="flex items-start gap-2 sm:items-center">
              <Bot size="base" __rawClassName="mt-0.5 sm:mt-0" />
              <span>
                <span className="font-bold">
                  Langfuse는 AI 코딩 agent와 함께 쓰기 좋습니다.
                </span>{" "}
                Langfuse Agent Skill, MCP 서버, CLI로 Claude Code, Codex 같은
                agent를 내 자료에 이으세요.
              </span>
            </div>
          </Callout>
        </div>
      )}
    </DismissController>
  );
}
