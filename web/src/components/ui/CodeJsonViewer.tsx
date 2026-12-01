/* eslint-disable @repo/component-file-structure */
import React18JsonView from "react18-json-view";
import type { ComponentProps } from "react";
import { useTheme } from "next-themes";
import type { MediaReturnType } from "@/src/features/media/validation";
import { LangfuseMediaView } from "./LangfuseMediaView";
import { classifyMediaValue } from "./media/mediaUtils.pure";
import { MediaReferenceTag } from "./media/MediaReferenceTag";
import {
  renderRichPromptContent,
  usePromptReferenceProjectId,
} from "./PromptReferences";
import {
  JSONView as PureJSONView,
  stringifyJsonNode,
} from "./CodeJsonViewer.pure";

export {
  IO_TABLE_CHAR_LIMIT,
  JsonSkeleton,
  stringifyJsonNode,
} from "./CodeJsonViewer.pure";

type JSONViewProps = Omit<
  ComponentProps<typeof PureJSONView>,
  "mediaContent" | "dark" | "renderString" | "renderNode"
> & {
  media?: MediaReturnType[];
  customizeNode?: ComponentProps<typeof PureJSONView>["renderNode"];
};

function JsonRenderer(props: ComponentProps<typeof React18JsonView>) {
  return (
    <React18JsonView
      {...props}
      enableClipboard
      customizeCopy={stringifyJsonNode}
    />
  );
}

export function JSONView({ media, customizeNode, ...props }: JSONViewProps) {
  const { resolvedTheme } = useTheme();
  const projectId = usePromptReferenceProjectId();
  return (
    <PureJSONView
      {...props}
      jsonRenderer={JsonRenderer}
      dark={resolvedTheme === "dark"}
      renderString={projectId ? renderRichPromptContent : undefined}
      mediaContent={
        media && media.length > 0
          ? media.map((item) => (
              <LangfuseMediaView
                mediaAPIReturnValue={item}
                variant="icon"
                key={item.mediaId}
              />
            ))
          : undefined
      }
      renderNode={(node) => {
        const customNode = customizeNode?.(node);
        if (customNode !== undefined) return customNode;
        const descriptor = classifyMediaValue(node);
        return descriptor ? (
          <MediaReferenceTag descriptor={descriptor} />
        ) : undefined;
      }}
    />
  );
}
