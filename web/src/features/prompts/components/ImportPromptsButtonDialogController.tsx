/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { type ReactNode, useState } from "react";
import { CheckCircle, XCircle, Loader2 } from "@langfuse/icons";
import { Dropzone } from "@/src/components/design-system/Dropzone/Dropzone";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { api } from "@/src/utils/api";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { CreatePromptSchema } from "@langfuse/shared";
import { z } from "zod";

type ImportItem = z.infer<typeof CreatePromptSchema>;

const IMPORT_MAX = 500;

const importPayloadSchema = z
  .array(CreatePromptSchema)
  .min(1, "파일의 배열이 비었습니다.")
  .max(
    IMPORT_MAX,
    `파일에 Prompt가 ${IMPORT_MAX}개보다 많습니다. 한 번에 ${IMPORT_MAX}개까지 가져올 수 있으니 파일을 나눠 가져오세요.`,
  );

function validateImportPayload(raw: unknown): ImportItem[] {
  if (!Array.isArray(raw)) {
    throw new Error("파일에는 Prompt의 JSON 배열이 있어야 합니다.");
  }
  const result = importPayloadSchema.safeParse(raw);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    throw new Error(firstIssue?.message ?? "가져올 내용이 올바르지 않습니다.");
  }
  return result.data;
}

type ImportResult = {
  name: string;
  success: boolean;
  error?: string;
};

type ImportState =
  | { step: "idle" }
  | { step: "parsed"; file: File; items: ImportItem[]; importError?: string }
  | { step: "error"; file?: File; error: string }
  | { step: "done"; results: ImportResult[] };

const ImportPromptsDialogContent: React.FC<{
  isImportPending: boolean;
  onClose: () => void;
  onImport: (items: ImportItem[]) => Promise<{ results: ImportResult[] }>;
}> = ({ isImportPending, onClose, onImport }) => {
  const capture = usePostHogClientCapture();
  const [state, setState] = useState<ImportState>({ step: "idle" });

  const handleFiles = (files: File[]) => {
    const file = files[0];
    if (!file) return;

    setState({ step: "idle" });

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result;
        if (typeof text !== "string")
          throw new Error("파일을 읽지 못했습니다.");
        const raw = JSON.parse(text) as unknown;
        const items = validateImportPayload(raw);
        setState({ step: "parsed", file, items });
      } catch (err) {
        setState({
          step: "error",
          file,
          error:
            err instanceof Error ? err.message : "파일 내용을 읽지 못했습니다.",
        });
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (state.step !== "parsed") return;
    capture("prompts:bulk_import_submit", { count: state.items.length });
    const parsedState = state;
    setState({ ...parsedState, importError: undefined });

    try {
      const data = await onImport(parsedState.items);
      setState({ step: "done", results: data.results });
    } catch (error) {
      setState({
        ...parsedState,
        importError:
          error instanceof Error
            ? error.message
            : "Prompt를 가져오지 못했습니다.",
      });
    }
  };

  if (state.step === "done") {
    const successCount = state.results.filter((r) => r.success).length;
    const failCount = state.results.filter((r) => !r.success).length;

    return (
      <>
        <DialogBody className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-bold">
              가져오기 끝 — 성공 {successCount}개, 실패 {failCount}개
            </p>
            <div className="max-h-64 overflow-y-auto rounded-md border p-2 text-sm">
              {state.results.map((r, index) => (
                <div
                  key={`${r.name}-${index}`}
                  className="flex items-start gap-2 py-1"
                >
                  {r.success ? (
                    <CheckCircle
                      size="base"
                      __rawClassName="mt-0.5 text-green-500"
                    />
                  ) : (
                    <XCircle
                      size="base"
                      color="destructive"
                      __rawClassName="mt-0.5"
                    />
                  )}
                  <span className="font-mono">{r.name}</span>
                  {r.error && (
                    <span className="text-muted-foreground ml-auto text-xs">
                      {r.error}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </DialogBody>

        <DialogFooter>
          <Button onClick={onClose} className="w-full">
            마치기
          </Button>
        </DialogFooter>
      </>
    );
  }

  const selectedFile =
    state.step === "parsed" || state.step === "error" ? state.file : undefined;
  const parsedItems = state.step === "parsed" ? state.items : null;
  const error = (() => {
    if (state.step === "error") {
      return state.error;
    }
    if (state.step === "parsed") {
      return state.importError;
    }
    return undefined;
  })();

  return (
    <>
      <DialogBody className="flex flex-col gap-4">
        <p className="text-muted-foreground text-sm">
          Langfuse에서 내보낸 JSON 파일을 올리세요. 같은 이름의 Prompt가 있으면
          새 버전으로 만듭니다.
        </p>
        <p className="text-muted-foreground text-sm">
          production 이름표는 가져오지 않습니다. 가져온 것 중 가장 새 버전에
          latest 이름표가 자동으로 붙습니다.
        </p>
        <Dropzone
          accept={{ "application/json": [".json"] }}
          isDisabled={isImportPending}
          maxFiles={1}
          maxSize={undefined}
          minSize={undefined}
          onDrop={handleFiles}
          onError={(error) => setState({ step: "error", error: error.message })}
          src={selectedFile ? [selectedFile] : undefined}
          variant="panel"
        />

        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}

        {parsedItems && (
          <p className="text-muted-foreground text-sm">
            Prompt {parsedItems.length}개를 가져올 수 있습니다.
          </p>
        )}
      </DialogBody>

      <DialogFooter>
        <Button
          onClick={handleImport}
          disabled={!parsedItems || isImportPending}
          className="w-full"
        >
          {isImportPending ? (
            <>
              <Loader2 size="base" __rawClassName="mr-2 animate-spin" />
              가져오는 중…
            </>
          ) : (
            "가져오기"
          )}
        </Button>
      </DialogFooter>
    </>
  );
};

export function ImportPromptsButtonDialogController({
  projectId,
  children,
}: {
  projectId: string;
  children: (control: {
    disabled: { reason: string } | undefined;
    openDialog: () => void;
  }) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const hasAccess = useHasProjectAccess({
    projectId,
    scope: "prompts:CUD",
  });
  const utils = api.useUtils();
  const importMutation = api.prompts.importBulk.useMutation({
    onSuccess: () => utils.prompts.invalidate(),
  });

  const disabled = hasAccess
    ? undefined
    : { reason: "Prompt를 가져올 권한이 없습니다." };

  const openDialog = () => {
    if (!hasAccess) return;

    setOpen(true);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && importMutation.isPending) return;

    setOpen(nextOpen);
  };

  return (
    <Dialog open={hasAccess && open} onOpenChange={handleOpenChange}>
      {children({ disabled, openDialog })}
      <DialogContent className="max-h-[90vh] min-h-0 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Prompt 가져오기</DialogTitle>
        </DialogHeader>
        <ImportPromptsDialogContent
          isImportPending={importMutation.isPending}
          onClose={() => handleOpenChange(false)}
          onImport={(items) =>
            importMutation.mutateAsync({ projectId, prompts: items })
          }
        />
      </DialogContent>
    </Dialog>
  );
}
