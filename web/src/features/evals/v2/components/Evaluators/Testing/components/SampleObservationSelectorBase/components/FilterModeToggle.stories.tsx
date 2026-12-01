/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import { fn } from "storybook/test";

import preview from "../../../../../../../../../../.storybook/preview";
import { FilterModeToggle } from "./FilterModeToggle";

const meta = preview.meta({ component: FilterModeToggle });

export const Query = meta.story({
  args: {
    mode: "query",
    onChange: fn(),
  },
});

export const Builder = meta.story({
  args: {
    mode: "builder",
    onChange: fn(),
  },
});
