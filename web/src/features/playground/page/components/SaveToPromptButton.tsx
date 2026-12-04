/* eslint-disable @repo/no-style-props, @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import { Check, Save } from "@langfuse/icons";
import { useRouter } from "next/router";
import { useState } from "react";

import { Button } from "@/src/components/ui/button";
import {
  InputCommand,
  InputCommandEmpty,
  InputCommandGroup,
  InputCommandInput,
  InputCommandItem,
  InputCommandList,
} from "@/src/components/ui/input-command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/src/components/ui/tooltip";
import { usePlaygroundContext } from "@/src/features/playground/page/context/PlaygroundProvider";
import usePlaygroundCache from "@/src/features/playground/page/hooks/usePlaygroundCache";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import useProjectIdFromURL from "@/src/hooks/useProjectIdFromURL";
import { api } from "@/src/utils/api";
import { cn } from "@/src/utils/tailwind";
import DocPopup, { DocPopupTrigger } from "@/src/components/layouts/doc-popup";
import { PromptType } from "@langfuse/shared";

interface SaveToPromptButtonProps {
  className?: string;
}

export const SaveToPromptButton: React.FC<SaveToPromptButtonProps> = ({
  className,
}) => {
  const [selectedPromptId, setSelectedPromptId] = useState("");
  const { modelParams, messages, output, promptVariables } =
    usePlaygroundContext();
  const capture = usePostHogClientCapture();
  const router = useRouter();
  const projectId = useProjectIdFromURL();
  const { setPlaygroundCache } = usePlaygroundCache();

  const allChatPromptNamesWithIds =
    api.prompts.allNames
      .useQuery(
        {
          projectId: projectId as string, // Typecast as query is enabled only when projectId is present
          type: PromptType.Chat,
        },
        { enabled: Boolean(projectId) },
      )
      .data?.map((prompt) => ({
        name: prompt.name,
        id: prompt.id,
      })) ?? [];

  const handleNewPrompt = async () => {
    capture("playground:save_to_new_prompt_button_click", { projectId });

    setPlaygroundCache({
      modelParams,
      messages,
      output,
      promptVariables,
    });

    await router.push(
      `/project/${projectId}/prompts/new?loadPlaygroundCache=true`,
    );
  };

  const handleNewPromptVersion = async () => {
    capture("playground:save_to_prompt_version_button_click", { projectId });

    setPlaygroundCache({
      modelParams,
      messages,
      output,
      promptVariables,
    });

    await router.push(
      `/project/${projectId}/prompts/new?promptId=${selectedPromptId}&loadPlaygroundCache=true`,
    );
  };

  return (
    <TooltipProvider delayDuration={300}>
      <Popover>
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "h-7 gap-1.5 px-2.5 text-xs @xl:hidden",
                  className,
                )}
              >
                <Save size="base" color="default" />
                <span className="sr-only">Prompt로 저장</span>
              </Button>
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent className="text-xs">Prompt로 저장</TooltipContent>
        </Tooltip>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "hidden h-7 gap-1.5 px-2.5 text-xs @xl:flex",
              className,
            )}
          >
            <Save size="base" color="default" />
            <span>Prompt로 저장</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent>
          <Button className="mt-2 w-full" onClick={handleNewPrompt}>
            새 Prompt로 저장
          </Button>
          <Divider />
          <InputCommand className="min-h-32">
            <InputCommandInput
              placeholder="대화 Prompt 찾기..."
              variant="bottom"
            />
            <InputCommandEmpty>
              찾은 대화 Prompt가 없습니다
              <DocPopup description="시험해 보기의 Prompt에는 system · user 메시지가 여럿 들어 있어 대화 Prompt로만 저장할 수 있습니다.">
                {({ getTriggerProps }) => (
                  <DocPopupTrigger triggerProps={getTriggerProps()} />
                )}
              </DocPopup>
            </InputCommandEmpty>
            <InputCommandGroup className="mt-2">
              <InputCommandList>
                {allChatPromptNamesWithIds.map((chatPrompt) => (
                  <InputCommandItem
                    key={chatPrompt.id}
                    title={chatPrompt.name}
                    value={chatPrompt.name}
                    onSelect={(currentValue) => {
                      const promptId =
                        allChatPromptNamesWithIds.find(
                          (prompt) => prompt.name === currentValue,
                        )?.id ?? "";

                      setSelectedPromptId(
                        promptId === selectedPromptId ? "" : promptId,
                      );
                    }}
                  >
                    <Check
                      size="base"
                      __rawClassName={cn(
                        "mr-2",
                        selectedPromptId === chatPrompt.id
                          ? "opacity-100"
                          : "opacity-0",
                      )}
                    />
                    <span className="overflow-hidden text-ellipsis whitespace-nowrap">
                      {chatPrompt.name}
                    </span>
                  </InputCommandItem>
                ))}
              </InputCommandList>
            </InputCommandGroup>
          </InputCommand>
          <Button
            className="mt-2 w-full"
            disabled={!Boolean(selectedPromptId)}
            onClick={handleNewPromptVersion}
          >
            Prompt 새 버전으로 저장
          </Button>
        </PopoverContent>
      </Popover>
    </TooltipProvider>
  );
};

function Divider() {
  return (
    <div className="my-3 flex flex-row justify-center align-middle">
      <div className="flex flex-1 flex-col">
        <div className="flex-1 border-b-2 border-gray-200" />
        <div className="flex-1" />
      </div>
      <p className="mx-2 text-sm text-gray-400">또는</p>
      <div className="flex flex-1 flex-col">
        <div className="flex-1 border-b-2 border-gray-200" />
        <div className="flex-1" />
      </div>
    </div>
  );
}
