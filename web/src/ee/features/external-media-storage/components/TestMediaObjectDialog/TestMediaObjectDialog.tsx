import { parseS3Uri } from "@langfuse/shared";
import Image from "next/image";
import { useId, useState, type SyntheticEvent } from "react";

import { MediaFileCard } from "@/src/components/MediaFileCard/MediaFileCard";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { classifyMediaValue } from "@/src/components/ui/media/mediaUtils";

export function TestMediaObjectDialog({
  isPending,
  onTest,
}: {
  isPending: boolean;
  onTest: (uri: string) => Promise<string | null>;
}) {
  const [uri, setUri] = useState("");
  const [preview, setPreview] = useState<{
    signedUrl: string;
    uri: string;
  } | null>(null);
  const formId = useId();
  const inputId = useId();

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submittedUri = uri.trim();
    setPreview(null);
    const signedUrl = await onTest(submittedUri);
    setPreview(signedUrl ? { signedUrl, uri: submittedUri } : null);
  };

  return (
    <Dialog
      closeOnInteractionOutside
      title="외부 미디어 시험"
      actions={[
        {
          disabled: !uri.trim(),
          form: formId,
          label: "시험",
          loading: isPending,
          type: "submit",
        },
      ]}
    >
      <Dialog.Body>
        <p className="text-muted-foreground text-sm">
          s3:// URI를 적으면 파일에 접근할 수 있는지와 브라우저 CORS를
          확인합니다.
        </p>
        <form id={formId} className="grid gap-2" onSubmit={handleSubmit}>
          <Label htmlFor={inputId}>S3 URI</Label>
          <Input
            id={inputId}
            value={uri}
            placeholder="s3://bucket/media/image.png"
            disabled={isPending}
            onChange={(event) => {
              setUri(event.target.value);
              setPreview(null);
            }}
          />
        </form>
        {preview ? (
          <MediaObjectPreview
            key={preview.signedUrl}
            signedUrl={preview.signedUrl}
            uri={preview.uri}
          />
        ) : null}
      </Dialog.Body>
    </Dialog>
  );
}

function MediaObjectPreview({
  signedUrl,
  uri,
}: {
  signedUrl: string;
  uri: string;
}) {
  const [hasLoadError, setHasLoadError] = useState(false);
  const descriptor = classifyMediaValue(uri);
  const contentType = descriptor?.contentType ?? "application/octet-stream";
  const fileName = parseS3Uri(uri)?.key.split("/").pop() || "외부 미디어";
  const mediaType = contentType.split("/")[0];

  const previewContent = (() => {
    switch (mediaType) {
      case "image":
        return (
          <Image
            className="max-h-80 max-w-full rounded border object-contain"
            src={signedUrl}
            alt={`${fileName} 미리 보기`}
            width={640}
            height={360}
            unoptimized
            onError={() => setHasLoadError(true)}
          />
        );
      case "audio":
        return (
          <audio
            aria-label={`${fileName} 미리 보기`}
            controls
            className="w-full"
            preload="metadata"
            onError={() => setHasLoadError(true)}
            src={signedUrl}
          />
        );
      case "video":
        return (
          <video
            aria-label={`${fileName} 미리 보기`}
            controls
            className="w-full"
            preload="metadata"
            playsInline
            onError={() => setHasLoadError(true)}
            src={signedUrl}
          />
        );
      default:
        return (
          <MediaFileCard
            contentType={contentType}
            fileName={fileName}
            onClick={() =>
              window.open(signedUrl, "_blank", "noopener,noreferrer")
            }
          />
        );
    }
  })();

  return (
    <div className="flex flex-col gap-2" aria-live="polite">
      <p className="text-sm font-bold">미리 보기</p>
      {previewContent}
      {hasLoadError ? (
        <p className="text-destructive text-sm">
          미디어 미리 보기를 불러오지 못했습니다.
        </p>
      ) : null}
    </div>
  );
}
