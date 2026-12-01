/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import preview from "../../../.storybook/preview";
import { V4MigrationLoadingState } from "./V4MigrationLoadingState";

const meta = preview.meta({
  component: V4MigrationLoadingState,
});

export const Loading = meta.story({});
