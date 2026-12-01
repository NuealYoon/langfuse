/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import preview from "@/.storybook/preview";
import { ConnectionModelsSkeleton } from "./ConnectionModelsSkeleton";

const meta = preview.meta({ component: ConnectionModelsSkeleton });

export const Loading = meta.story({});
