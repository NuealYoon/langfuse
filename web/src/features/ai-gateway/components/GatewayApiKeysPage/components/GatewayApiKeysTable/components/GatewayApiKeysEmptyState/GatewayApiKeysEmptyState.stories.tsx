/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import { fn } from "storybook/test";

import preview from "@/.storybook/preview";
import { GatewayApiKeysEmptyState } from "./GatewayApiKeysEmptyState";

const meta = preview.meta({ component: GatewayApiKeysEmptyState });

export const Default = meta.story({ args: { onCreateKey: fn() } });
