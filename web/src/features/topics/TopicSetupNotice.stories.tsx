/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { TopicSetupNotice } from "./TopicSetupNotice";

const meta = preview.meta({ component: TopicSetupNotice });

export const Landing = meta.story({
  args: {
    notice: { status: null },
    canWrite: true,
    canConfigure: true,
    showOnboarding: true,
    onStart: fn(),
    onKeepOff: fn(),
    onTurnBackOn: fn(),
  },
});
