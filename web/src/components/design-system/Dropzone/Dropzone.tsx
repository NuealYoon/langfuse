"use client";

import { cva } from "class-variance-authority";
import { PaperclipIcon, UploadIcon } from "@langfuse/icons";
import { useMemo } from "react";
import { DropzoneController } from "../DropzoneController/DropzoneController";
import { cn } from "@/src/utils/tailwind";

const renderBytes = (bytes: number) => {
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(2)}${units[unitIndex]}`;
};

export type DropzoneProps = {
  accept: Record<string, string[]> | undefined;
  isDisabled: boolean;
  minSize: number | undefined;
  onError: ((error: Error) => void) | undefined;
  src: File[] | undefined;
  maxFiles: number;
  maxSize: number | undefined;
  onDrop: (acceptedFiles: File[]) => void;
  variant: "compact" | "panel";
};

const dropzoneVariants = cva(
  "ring-offset-background focus-visible:ring-ring relative inline-flex h-auto w-full flex-col items-center justify-center overflow-hidden rounded-md text-sm whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        compact:
          "border-none bg-background p-0 text-left hover:bg-accent hover:text-accent-foreground",
        panel:
          "border-border-contrast bg-secondary/50 border border-dashed p-8 hover:bg-accent hover:text-accent-foreground",
      },
      isDragActive: {
        true: "ring-ring ring-1 outline-hidden",
        false: null,
      },
    },
  },
);

const MAX_LABEL_ITEMS = 3;

export const Dropzone = ({
  accept,
  maxFiles,
  maxSize,
  minSize,
  onDrop,
  onError,
  isDisabled,
  src,
  variant,
}: DropzoneProps) => {
  const contentText = useMemo(() => {
    if (variant === "compact") {
      if (!src?.length) {
        return "파일 붙이기";
      }

      return `파일 ${src.length}개 • ${(
        src.reduce((total, file) => total + file.size, 0) /
        (1024 * 1024)
      ).toFixed(2)} MB`;
    }

    if (!src) {
      return "";
    }

    if (src.length > MAX_LABEL_ITEMS) {
      return `${new Intl.ListFormat("ko").format(
        src.slice(0, MAX_LABEL_ITEMS).map((file) => file.name),
      )} 외 ${src.length - MAX_LABEL_ITEMS}개`;
    }

    return new Intl.ListFormat("ko").format(src.map((file) => file.name));
  }, [src, variant]);

  const caption = useMemo(() => {
    const acceptedTypes = accept
      ? `받는 형식: ${new Intl.ListFormat("ko").format(Object.keys(accept))}`
      : "";

    if (minSize && maxSize) {
      return `${acceptedTypes} ${renderBytes(minSize)} 이상 ${renderBytes(maxSize)} 이하`;
    }

    if (minSize) {
      return `${acceptedTypes} ${renderBytes(minSize)} 이상`;
    }

    if (maxSize) {
      return `${acceptedTypes} ${renderBytes(maxSize)} 이하`;
    }

    return acceptedTypes;
  }, [accept, maxSize, minSize]);

  const emptyStateTitle = "파일 올리기";
  const emptyStateDescription = "끌어다 놓거나 눌러서 올리세요";
  const panelTitle = src?.length ? contentText : emptyStateTitle;
  const panelDescription = src?.length
    ? "끌어다 놓거나 눌러서 바꾸세요"
    : emptyStateDescription;

  return (
    <DropzoneController
      accept={accept}
      maxFiles={maxFiles}
      maxSize={maxSize}
      minSize={minSize}
      onError={onError}
      isDisabled={isDisabled}
      onDrop={onDrop}
    >
      {({ getRootProps, getInputProps, isDragActive }) => (
        <button
          key={JSON.stringify(src)}
          className={dropzoneVariants({ isDragActive, variant })}
          disabled={isDisabled}
          type="button"
          {...getRootProps()}
        >
          <input {...getInputProps()} disabled={isDisabled} />
          {variant === "compact" && (
            <div className="flex w-full cursor-pointer items-center justify-start gap-2 p-2 text-xs">
              <PaperclipIcon size="base" />
              <span className="truncate" title={contentText}>
                {contentText}
              </span>
            </div>
          )}
          {variant === "panel" && (
            <div className="flex flex-col items-center justify-center">
              <div className="bg-muted text-muted-foreground flex size-8 items-center justify-center rounded-md">
                <UploadIcon size="base" />
              </div>
              <p
                className={cn(
                  "my-2 w-full truncate text-sm font-bold",
                  !src?.length && "text-wrap",
                )}
                title={panelTitle}
              >
                {panelTitle}
              </p>
              <p
                className={cn(
                  "text-muted-foreground w-full text-xs text-wrap",
                  !src?.length && "truncate",
                )}
                title={src?.length ? undefined : panelDescription}
              >
                {panelDescription}
              </p>
              {!src?.length && caption && (
                <p className="text-muted-foreground text-xs text-wrap">
                  {caption}.
                </p>
              )}
            </div>
          )}
        </button>
      )}
    </DropzoneController>
  );
};
