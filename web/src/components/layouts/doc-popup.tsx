/* eslint-disable @repo/component-file-structure */
import type { ComponentProps } from "react";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import PureDocPopup from "./doc-popup.pure";
export { DocPopupTrigger, type DocPopupProps } from "./doc-popup.pure";

export default function DocPopup(props: ComponentProps<typeof PureDocPopup>) {
  const capture = usePostHogClientCapture();
  return (
    <PureDocPopup
      {...props}
      onOpen={() =>
        capture("help_popup:opened", {
          hfref: props.href,
          description: props.description,
        })
      }
      onLinkClick={() =>
        capture("help_popup:href_clicked", {
          href: props.href,
          description: props.description,
        })
      }
    />
  );
}
