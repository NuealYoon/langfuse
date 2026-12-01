/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import preview from "../../../../../../../../.storybook/preview";
import { VariableMappingBinding } from "./VariableMappingBinding";

const meta = preview.meta({ component: VariableMappingBinding });

export const Default = meta.story({
  args: {
    columnLabel: "Metadata",
    jsonSelector: "$.source",
  },
});

export const LongPath = meta.story({
  args: {
    columnLabel: "Input",
    jsonSelector: "$.customer.support.tickets[*].messages[*].content",
  },
});
