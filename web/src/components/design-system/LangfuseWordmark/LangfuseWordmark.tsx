import type { ComponentProps } from "react";
import { env } from "@/src/env.mjs";
import { LangfuseWordmark as PureLangfuseWordmark } from "./LangfuseWordmark.pure";

export function LangfuseWordmark(
  props: Omit<ComponentProps<typeof PureLangfuseWordmark>, "basePath">,
) {
  return (
    <PureLangfuseWordmark {...props} basePath={env.NEXT_PUBLIC_BASE_PATH} />
  );
}
