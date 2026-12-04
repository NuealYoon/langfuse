import Header from "@/src/components/layouts/header";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { Codeblock as CodeBlock } from "@/src/components/design-system/Codeblock/Codeblock";
import Link from "next/link";
import { Bot, SquareTerminal, Sparkles } from "@langfuse/icons";

const DocsButton = ({ href }: { href: string }) => (
  <Button asChild variant="ghost">
    <Link href={href} target="_blank">
      문서 ↗
    </Link>
  </Button>
);

const ManageApiKeysButton = ({ projectId }: { projectId: string }) => (
  <Button asChild variant="secondary">
    <Link href={`/project/${projectId}/settings/api-keys`}>API 키 관리</Link>
  </Button>
);

export function DeveloperToolsSettings({ projectId }: { projectId: string }) {
  return (
    <div>
      <Header title="MCP & CLI" />
      <p className="text-muted-foreground mb-6 text-sm">
        터미널과 AI 코딩 agent에서 Langfuse를 쓰세요. 개발하던 곳을 벗어나지
        않고 trace, Prompt, 데이터셋, 점수 같은 Langfuse 자료를 나와 agent가
        읽고 쓸 수 있습니다.
      </p>
      <div className="space-y-6">
        <Card className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles size="lg" color="foreground" />
            <span className="font-bold">Agent Skill</span>
          </div>
          <p className="text-primary mb-4 text-sm">
            Langfuse Agent Skill은 Anthropic의 Agent Skills 표준을 따르는 공개
            소스 skill입니다. AI 코딩 agent(Claude Code, Cursor, Windsurf)가
            Langfuse 기능을 쓰고 권하는 방식을 따르게 해서 더 좋은 결과를
            냅니다.
          </p>
          <CodeBlock
            language="shell"
            // eslint-disable-next-line react/jsx-curly-brace-presence
            value={`npx skills add langfuse/skills --skill "langfuse"`}
          />
          <div className="mt-4 flex items-center gap-2">
            <DocsButton href="https://langfuse.com/docs/api-and-data-platform/features/agent-skill" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <Bot size="lg" color="foreground" />
            <span className="font-bold">MCP 서버</span>
          </div>
          <p className="text-primary mb-4 text-sm">
            Langfuse MCP 서버를 쓰면 AI 도우미와 agent가 Model Context
            Protocol로 Langfuse 자료를 다룰 수 있습니다. 읽기와 쓰기를 모두
            지원하고, 허용 목록으로 읽기만 하게 막을 수 있습니다. 프로젝트의 API
            키 한 쌍으로 인증합니다.
          </p>
          <CodeBlock
            language="shell"
            value={`claude mcp add --transport http langfuse \\
  https://cloud.langfuse.com/api/public/mcp \\
  --header "Authorization: Basic {your-base64-token}"`}
          />
          <div className="mt-4 flex items-center gap-2">
            <ManageApiKeysButton projectId={projectId} />
            <DocsButton href="https://langfuse.com/docs/api-and-data-platform/features/mcp-server" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <SquareTerminal size="lg" color="foreground" />
            <span className="font-bold">CLI</span>
          </div>
          <p className="text-primary mb-4 text-sm">
            Langfuse CLI로 터미널에서 Langfuse API 전체를 쓸 수 있습니다. 모든
            API 주소를 감싸고 있어 trace, Prompt, 데이터셋, 점수, session을
            셸이나 스크립트에서 바로 다룹니다. Langfuse SDK와 같은 API 키 한
            쌍을 씁니다.
          </p>
          <CodeBlock
            language="shell"
            value={`export LANGFUSE_PUBLIC_KEY="pk-lf-..."
export LANGFUSE_SECRET_KEY="sk-lf-..."

npx langfuse-cli api <resource> <action>`}
          />
          <div className="mt-4 flex items-center gap-2">
            <ManageApiKeysButton projectId={projectId} />
            <DocsButton href="https://langfuse.com/docs/api-and-data-platform/features/cli" />
          </div>
        </Card>
      </div>
    </div>
  );
}
