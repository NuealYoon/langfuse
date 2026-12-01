import type { ComponentProps } from "react";
import { useTheme } from "next-themes";
import { CodeSection as PureCodeSection } from "./CodeSection.pure";

export function CodeSection(props: ComponentProps<typeof PureCodeSection>) {
  const { resolvedTheme } = useTheme();
  const theme =
    resolvedTheme === "dark" || resolvedTheme === "light"
      ? resolvedTheme
      : undefined;
  return <PureCodeSection {...props} theme={props.theme ?? theme} />;
}
