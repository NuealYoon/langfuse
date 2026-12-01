/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import preview from "@/.storybook/preview";
import { GatewayDefaultBudgetTag } from "./GatewayDefaultBudgetTag";

const meta = preview.meta({ component: GatewayDefaultBudgetTag });

export const Key = meta.story({ args: { subject: "key" } });

export const User = meta.story({ args: { subject: "user" } });
