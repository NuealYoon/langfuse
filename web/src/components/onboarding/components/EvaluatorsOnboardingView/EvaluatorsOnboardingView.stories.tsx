/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import { fn } from "storybook/test";

import preview from "../../../../../.storybook/preview";
import { EvaluatorsOnboardingView } from "./EvaluatorsOnboardingView";

const meta = preview.meta({
  component: EvaluatorsOnboardingView,
});

export const Default = meta.story({
  args: {
    codeEvaluatorLanguageDescription: "TypeScript or Python",
    createEvaluatorAction: {
      label: "Create Evaluator",
      onClick: fn(),
    },
  },
});
