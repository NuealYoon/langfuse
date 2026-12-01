import type { ComponentProps } from "react";
import { env } from "@/src/env.mjs";
import { LangfuseIcon as PureLangfuseIcon } from "./LangfuseIcon.pure";

export function LangfuseIcon(
  props: Omit<ComponentProps<typeof PureLangfuseIcon>, "basePath">,
) {
  return <PureLangfuseIcon {...props} basePath={env.NEXT_PUBLIC_BASE_PATH} />;
}
