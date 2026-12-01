import type { ComponentProps } from "react";
import { useTheme } from "next-themes";
import { SyntaxHighlight as PureSyntaxHighlight } from "./SyntaxHighlight.pure";

export function SyntaxHighlight(
  props: ComponentProps<typeof PureSyntaxHighlight>,
) {
  const { resolvedTheme } = useTheme();
  const theme =
    resolvedTheme === "dark" || resolvedTheme === "light"
      ? resolvedTheme
      : undefined;
  return <PureSyntaxHighlight {...props} theme={props.theme ?? theme} />;
}
