/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import { fn } from "storybook/test";

import preview from "@/.storybook/preview";
import { GatewayLoadError } from "./GatewayLoadError";

const meta = preview.meta({
  component: GatewayLoadError,
  args: { onRetry: fn() },
});

export const Setup = meta.story({
  args: { kind: "setup" },
});

export const Providers = meta.story({
  args: { kind: "providers" },
});
