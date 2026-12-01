/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import preview from "../../../.storybook/preview";
import { fn } from "storybook/test";
import { ColumnVisibilityHeader } from "./ColumnVisibilityHeader";

const meta = preview.meta({ component: ColumnVisibilityHeader });

export const Default = meta.story({
  args: {},
});

export const Modified = meta.story({
  args: { onRestoreDefaults: fn() },
});
