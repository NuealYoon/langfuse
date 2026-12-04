import React from "react";
import { type UseFormReturn } from "react-hook-form";
import { type BaseActionHandler } from "./BaseActionHandler";
import { WebhookActionForm, formatWebhookHeaders } from "./WebhookActionForm";
import {
  type AutomationDomain,
  type AvailableWebhookApiSchema,
  WebhookProtectedHeaders,
  TriggerEventSource,
  type ActionCreate,
  type ActionDomain,
} from "@langfuse/shared";
import { z } from "zod";
import { areDestinationUrlsEquivalent } from "@/src/features/automations/destinationUrl";

// Define the form schema for webhook actions
const WebhookActionFormSchema = z.object({
  webhook: z.object({
    url: z.url("올바른 URL이 아닙니다"),
    headers: z
      .array(
        z.object({
          name: z.string(),
          value: z.string(),
          displayValue: z.string(),
          isSecret: z.boolean(),
          wasSecret: z.boolean(),
        }),
      )
      .default([]),
    originalUrl: z.string().optional(),
  }),
});

type WebhookActionFormData = z.infer<typeof WebhookActionFormSchema>;

/**
 * apiVersionForEventSource derives the stored webhook payload version from the
 * trigger's event source. There is only one version per source today, so this
 * is not user-editable and is deliberately not part of the form state — keeping
 * it derived is what stops it from drifting when the event source changes.
 */
const apiVersionForEventSource = (
  eventSource?: TriggerEventSource,
): z.infer<typeof AvailableWebhookApiSchema> => {
  switch (eventSource) {
    case TriggerEventSource.Skill:
      return { skill: "v1" };
    case TriggerEventSource.Monitor:
      return { monitor: "v1" };
    case TriggerEventSource.ProjectNotification:
      return { "project-notification": "v1" };
    default:
      return { prompt: "v1" };
  }
};

// Define a type for header pairs
type HeaderPair = {
  name: string;
  value: string;
  displayValue: string;
  isSecret: boolean;
  wasSecret: boolean;
};

export class WebhookActionHandler implements BaseActionHandler<WebhookActionFormData> {
  actionType = "WEBHOOK" as const;

  // Parse existing headers if available
  private parseHeaders(automation?: AutomationDomain): HeaderPair[] {
    if (
      automation?.action?.type === "WEBHOOK" &&
      automation?.action?.config &&
      "displayHeaders" in automation.action.config &&
      automation.action.config.displayHeaders
    ) {
      try {
        const displayHeaders = automation.action.config.displayHeaders;

        return Object.entries(displayHeaders).map(([name, headerObj]) => ({
          name,
          value: headerObj.secret ? "" : headerObj.value,
          displayValue: headerObj.value,
          isSecret: headerObj.secret,
          wasSecret: headerObj.secret,
        }));
      } catch (e) {
        console.error("Failed to parse headers:", e);
        return [];
      }
    }
    return [];
  }

  getDefaultValues(automation?: AutomationDomain): WebhookActionFormData {
    const storedUrl =
      automation?.action?.type === "WEBHOOK" &&
      automation?.action?.config &&
      "url" in automation.action.config
        ? automation.action.config.url
        : undefined;
    return {
      webhook: {
        url: storedUrl || "",
        headers: this.parseHeaders(automation),
        originalUrl: storedUrl,
      },
    };
  }

  validateFormData(formData: WebhookActionFormData): {
    isValid: boolean;
    errors?: string[];
  } {
    const errors: string[] = [];

    if (!formData.webhook?.url) {
      errors.push("Webhook URL을 적으세요");
    }

    const originalUrl = formData.webhook?.originalUrl;
    const isUrlChanged =
      originalUrl !== undefined &&
      !areDestinationUrlsEquivalent(formData.webhook.url, originalUrl);

    // Validate headers
    if (formData.webhook?.headers) {
      formData.webhook.headers.forEach((header: HeaderPair, index: number) => {
        if (
          isUrlChanged &&
          header.wasSecret &&
          header.name.trim() &&
          !header.value.trim()
        ) {
          errors.push(
            `헤더 ${index + 1}: Webhook URL을 바꿀 때는 비밀 값을 다시 적으세요`,
          );
        }

        // Only validate non-empty headers
        if (header.name.trim() || header.value.trim()) {
          if (!header.name.trim()) {
            errors.push(`헤더 ${index + 1}: 이름을 적으세요`);
          }
          if (!header.value.trim() && !header.isSecret) {
            errors.push(`헤더 ${index + 1}: 값을 적으세요`);
          }
          if (header.wasSecret !== header.isSecret && !header.value.trim()) {
            errors.push(
              `헤더 ${index + 1}: 헤더를 ${header.wasSecret ? "공개" : "비밀"}로 바꿀 때는 값을 적어야 합니다`,
            );
          }

          // Check if header name conflicts with managed headers
          if (
            header.name.trim() &&
            WebhookProtectedHeaders.includes(header.name.trim().toLowerCase())
          ) {
            errors.push(
              `헤더 ${index + 1}: "${header.name}"은(는) Langfuse가 자동으로 넣는 헤더라서 바꿀 수 없습니다`,
            );
          }
        }
      });

      // check if header name is already in the form
      // Check for duplicate header names (case-insensitive)
      const headerNames = formData.webhook.headers
        .filter((h) => h.name.trim()) // Only check non-empty header names
        .map((h) => h.name.trim().toLowerCase());

      const uniqueHeaderNames = new Set(headerNames);
      if (uniqueHeaderNames.size < headerNames.length) {
        errors.push("헤더 이름이 겹칩니다(대소문자를 구분하지 않습니다)");
      }
    }

    return {
      isValid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    };
  }

  buildActionConfig(
    formData: WebhookActionFormData,
    eventSource?: TriggerEventSource,
  ): ActionCreate {
    // Convert headers array to requestHeaders format
    let headersObject: Record<string, { secret: boolean; value: string }> = {};

    if (formData.webhook?.headers) {
      headersObject = formatWebhookHeaders(formData.webhook.headers);
    }

    return {
      type: "WEBHOOK",
      url: formData.webhook?.url || "",
      requestHeaders: headersObject,
      apiVersion: apiVersionForEventSource(eventSource),
    };
  }

  renderForm(props: {
    form: UseFormReturn<WebhookActionFormData>;
    disabled: boolean;
    projectId: string;
    action?: ActionDomain;
  }) {
    return (
      <WebhookActionForm
        form={props.form}
        disabled={props.disabled}
        projectId={props.projectId}
        action={props.action}
      />
    );
  }
}
