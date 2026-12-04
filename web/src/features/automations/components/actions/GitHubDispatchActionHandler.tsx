import React from "react";
import { type UseFormReturn } from "react-hook-form";
import { type BaseActionHandler } from "./BaseActionHandler";
import { GitHubDispatchActionForm } from "./GitHubDispatchActionForm";
import {
  type AutomationDomain,
  type ActionCreate,
  type ActionDomain,
} from "@langfuse/shared";
import { z } from "zod";
import { areDestinationUrlsEquivalent } from "@/src/features/automations/destinationUrl";

// Define the form schema for GitHub dispatch actions
const GitHubDispatchActionFormSchema = z.object({
  githubDispatch: z.object({
    url: z.url("올바른 URL이 아닙니다"),
    eventType: z.string().min(1, "이벤트 종류를 적으세요").max(100),
    githubToken: z.string(),
    displayGitHubToken: z.string().optional(), // Display value for existing token
    originalUrl: z.string().optional(),
  }),
});

type GitHubDispatchActionFormData = z.infer<
  typeof GitHubDispatchActionFormSchema
>;

export class GitHubDispatchActionHandler implements BaseActionHandler<GitHubDispatchActionFormData> {
  actionType = "GITHUB_DISPATCH" as const;

  getDefaultValues(
    automation?: AutomationDomain,
  ): GitHubDispatchActionFormData {
    return {
      githubDispatch: {
        url:
          (automation?.action?.type === "GITHUB_DISPATCH" &&
            automation?.action?.config &&
            "url" in automation.action.config &&
            automation.action.config.url) ||
          "",
        eventType:
          (automation?.action?.type === "GITHUB_DISPATCH" &&
            automation?.action?.config &&
            "eventType" in automation.action.config &&
            automation.action.config.eventType) ||
          "",
        githubToken: "", // Never populate with existing token for security
        displayGitHubToken:
          automation?.action?.type === "GITHUB_DISPATCH" &&
          automation?.action?.config &&
          "displayGitHubToken" in automation.action.config
            ? automation.action.config.displayGitHubToken
            : undefined,
        originalUrl:
          automation?.action?.type === "GITHUB_DISPATCH" &&
          automation?.action?.config &&
          "url" in automation.action.config
            ? automation.action.config.url
            : undefined,
      },
    };
  }

  validateFormData(formData: GitHubDispatchActionFormData): {
    isValid: boolean;
    errors?: string[];
  } {
    const errors: string[] = [];

    if (!formData.githubDispatch?.url) {
      errors.push("GitHub dispatch URL을 적으세요");
    }

    if (!formData.githubDispatch?.eventType) {
      errors.push("이벤트 종류를 적으세요");
    } else if (formData.githubDispatch.eventType.length > 100) {
      errors.push("이벤트 종류는 100자까지 적을 수 있습니다");
    }

    const existingUrl = formData.githubDispatch?.originalUrl;
    const isUrlChanged =
      existingUrl !== undefined &&
      !areDestinationUrlsEquivalent(formData.githubDispatch.url, existingUrl);

    if (isUrlChanged && !formData.githubDispatch?.githubToken.trim()) {
      errors.push("주소를 바꿀 때는 GitHub Token을 적어야 합니다");
    } else if (
      !formData.githubDispatch?.githubToken.trim() &&
      !formData.githubDispatch?.displayGitHubToken
    ) {
      errors.push("GitHub Token을 적으세요");
    }

    return {
      isValid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    };
  }

  buildActionConfig(formData: GitHubDispatchActionFormData): ActionCreate {
    return {
      type: "GITHUB_DISPATCH",
      // Only include fields if they have values (for updates)
      ...(formData.githubDispatch?.url
        ? { url: formData.githubDispatch.url }
        : {}),
      ...(formData.githubDispatch?.eventType
        ? { eventType: formData.githubDispatch.eventType }
        : {}),
      ...(formData.githubDispatch?.githubToken
        ? { githubToken: formData.githubDispatch.githubToken }
        : {}),
    };
  }

  renderForm(props: {
    form: UseFormReturn<GitHubDispatchActionFormData>;
    disabled: boolean;
    projectId: string;
    action?: ActionDomain;
  }) {
    return (
      <GitHubDispatchActionForm
        form={props.form}
        disabled={props.disabled}
        projectId={props.projectId}
        action={props.action}
      />
    );
  }
}
