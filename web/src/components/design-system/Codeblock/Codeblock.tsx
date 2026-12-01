import type { ComponentProps } from "react";
import { useTheme } from "next-themes";
import { Codeblock as PureCodeblock } from "./Codeblock.pure";
export type { CodeblockLanguage } from "./Codeblock.pure";

export function Codeblock(props: ComponentProps<typeof PureCodeblock>) {
  const { resolvedTheme } = useTheme();
  const theme =
    resolvedTheme === "dark" || resolvedTheme === "light"
      ? resolvedTheme
      : undefined;
  return <PureCodeblock {...props} theme={props.theme ?? theme} />;
}
