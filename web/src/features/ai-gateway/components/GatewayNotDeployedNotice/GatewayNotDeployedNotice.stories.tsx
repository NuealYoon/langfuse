/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import preview from "@/.storybook/preview";
import { GatewayNotDeployedNotice } from "./GatewayNotDeployedNotice";

const meta = preview.meta({ component: GatewayNotDeployedNotice });

export const Default = meta.story({});
