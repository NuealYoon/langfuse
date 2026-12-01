/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import preview from "@/.storybook/preview";
import { GATEWAY_FIRST_REQUEST_DOCS_URL } from "@/src/features/ai-gateway/constants/gatewayDocsUrls";
import { GatewayAnalyticsNoKeysEmptyState } from "./GatewayAnalyticsNoKeysEmptyState";

const meta = preview.meta({
  component: GatewayAnalyticsNoKeysEmptyState,
  parameters: { layout: "padded" },
});

export const Default = meta.story({
  args: {
    gatewayKeysHref: "/organization/org-1/ai-gateway/api-keys",
    docsHref: GATEWAY_FIRST_REQUEST_DOCS_URL,
  },
});
