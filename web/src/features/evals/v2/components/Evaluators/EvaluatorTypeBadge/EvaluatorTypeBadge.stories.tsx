/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import preview from "../../../../../../../.storybook/preview";
import { EvaluatorTypeBadge } from "./EvaluatorTypeBadge";

const meta = preview.meta({ component: EvaluatorTypeBadge });

export const LlmAsJudge = meta.story({
  args: { type: "LLM_AS_JUDGE" },
});

export const Code = meta.story({
  args: { type: "CODE" },
});
