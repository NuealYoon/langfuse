/* eslint-disable no-nested-ternary */
import { Input } from "@/src/components/ui/input";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { type UseFormReturn } from "react-hook-form";
import { type ActionDomain } from "@langfuse/shared";
import { ExternalLink } from "@langfuse/icons";
import Link from "next/link";
import { areDestinationUrlsEquivalent } from "@/src/features/automations/destinationUrl";

interface GitHubDispatchActionFormProps {
  form: UseFormReturn<any>;
  disabled: boolean;
  projectId: string;
  action?: ActionDomain;
}

export const GitHubDispatchActionForm: React.FC<
  GitHubDispatchActionFormProps
> = ({ form, disabled }) => {
  const displayGitHubToken = form.watch("githubDispatch.displayGitHubToken");
  const currentUrl = form.watch("githubDispatch.url");
  const originalUrl = form.watch("githubDispatch.originalUrl");
  const isUrlChanged =
    originalUrl !== undefined &&
    !areDestinationUrlsEquivalent(currentUrl, originalUrl);

  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="githubDispatch.url"
        rules={{ required: "Repository Dispatch URL을 적으세요" }}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex items-center">
              Repository Dispatch URL{" "}
              <span className="text-destructive ml-1">*</span>
            </FormLabel>
            <FormControl>
              <Input
                placeholder="https://api.github.com/repos/owner/repo/dispatches"
                disabled={disabled}
                {...field}
              />
            </FormControl>
            <FormDescription>
              repository dispatch를 보낼 GitHub API 주소입니다.{" "}
              <Link
                href="https://docs.github.com/en/rest/repos/repos#create-a-repository-dispatch-event"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary inline-flex items-center hover:underline"
              >
                더 알아보기 <ExternalLink size="sm" __rawClassName="ml-1" />
              </Link>
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="githubDispatch.eventType"
        rules={{ required: "이벤트 종류를 적으세요" }}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex items-center">
              이벤트 종류 <span className="text-destructive ml-1">*</span>
            </FormLabel>
            <FormControl>
              <Input
                placeholder="prompt-update"
                disabled={disabled}
                {...field}
              />
            </FormControl>
            <FormDescription>
              GitHub Actions 워크플로를 시작할 이벤트 종류입니다. 워크플로
              파일의{" "}
              <code className="text-xs">on.repository_dispatch.types</code>{" "}
              필터에 씁니다.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="githubDispatch.githubToken"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex items-center">
              GitHub 개인 접근 Token
              {(!displayGitHubToken || isUrlChanged) && (
                <span className="text-destructive ml-1">*</span>
              )}
            </FormLabel>
            <FormControl>
              <Input
                type="password"
                placeholder={displayGitHubToken || "ghp_..."}
                disabled={disabled}
                {...field}
              />
            </FormControl>
            <FormDescription>
              repository dispatch에 쓸 GitHub PAT입니다.{" "}
              <code className="text-xs">repo</code> 권한이 있어야 합니다.
              {isUrlChanged
                ? " 주소를 바꿀 때는 새 Token을 적으세요."
                : displayGitHubToken
                  ? " 비워 두면 지금 Token을 그대로 씁니다."
                  : ""}{" "}
              <Link
                href="https://github.com/settings/tokens/new?scopes=repo&description=Langfuse%20Automation"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary inline-flex items-center hover:underline"
              >
                Token 만들기 <ExternalLink size="sm" __rawClassName="ml-1" />
              </Link>
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
