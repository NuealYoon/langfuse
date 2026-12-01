/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import preview from "@/.storybook/preview";
import { ModelListingDeniedAlert } from "./ModelListingDeniedAlert";

const meta = preview.meta({ component: ModelListingDeniedAlert });

export const Default = meta.story({ args: { provider: "BEDROCK" } });

export const Xai = meta.story({ args: { provider: "XAI" } });
