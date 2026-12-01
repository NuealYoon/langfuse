/* eslint-disable boundaries/dependencies -- Legacy story; migrate its runtime imports to pure modules before removing this exception. */
import preview from "../../../../.storybook/preview";
import { SkillVersionHistory } from "./SkillVersionHistory";

const meta = preview.meta({ component: SkillVersionHistory });

export const NewSkill = meta.story({
  args: { kind: "new" },
});
