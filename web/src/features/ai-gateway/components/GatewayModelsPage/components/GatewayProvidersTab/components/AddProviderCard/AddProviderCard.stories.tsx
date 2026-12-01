/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import { fn } from "storybook/test";

import preview from "@/.storybook/preview";
import { AddProviderCard } from "./AddProviderCard";

const meta = preview.meta({
  component: AddProviderCard,
  args: { onAdd: fn() },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story({});
