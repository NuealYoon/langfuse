import { Globe, Link, Share2 } from "@langfuse/icons";

import { type DropdownMenuItemDefinition } from "@/src/components/design-system/DropdownMenu/DropdownMenu";
import {
  getShareUrl,
  usePublishObject,
} from "@/src/components/usePublishObject";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { copyTextToClipboard } from "@/src/utils/clipboard";

/**
 * Publish menu items for a trace or session detail header: Make Public while
 * private, Copy share link + Unshare while public. Publishing copies the link
 * and toasts.
 */
export function useShareMenuItems({
  kind,
  projectId,
  objectId,
  isPublic,
  shareUrl,
  timestamp,
}: {
  kind: "trace" | "session";
  projectId: string;
  objectId: string;
  isPublic: boolean;
  shareUrl?: string;
  timestamp?: Date;
}): DropdownMenuItemDefinition[] {
  const publish = usePublishObject({ kind, projectId, objectId, timestamp });
  const label = kind === "trace" ? "Trace" : "Session";

  let disabled: { reason: string } | undefined;
  if (!publish.hasAccess) {
    disabled = { reason: `공유할 권한이 없습니다(${label}).` };
  } else if (publish.isPending) {
    disabled = { reason: "공유 상태를 바꾸는 중입니다." };
  }

  const toggle = (nextPublic: boolean) => {
    // Clipboard writes must happen inside the click; copy before the request.
    if (nextPublic) copyTextToClipboard(getShareUrl(shareUrl));
    publish
      .toggle(nextPublic)
      .then(() => {
        if (!nextPublic) return;
        showSuccessToast({
          operation: "sharing.enable",
          title: `${label} 공개함`,
          description:
            "링크가 있으면 누구나 볼 수 있습니다. 링크를 복사했습니다.",
        });
      })
      .catch(() => undefined);
  };

  if (isPublic) {
    return [
      {
        type: "item",
        id: "copy-share-link",
        title: "공유 링크 복사",
        icon: Link,
        onClick: () => {
          copyTextToClipboard(getShareUrl(shareUrl));
        },
      },
      {
        type: "item",
        id: "unshare",
        title: "공유 그만두기",
        icon: Globe,
        disabled,
        onClick: () => toggle(false),
      },
    ];
  }

  return [
    {
      type: "item",
      id: "share",
      title: "공개하기",
      icon: Share2,
      disabled,
      onClick: () => toggle(true),
    },
  ];
}
