import { useEffect } from "react";
import { type UseFormReturn } from "react-hook-form";

interface UsePromptNameValidationProps {
  currentName: string | undefined;
  allPrompts: { value: string }[] | undefined;
  form: UseFormReturn<any>;
}

export const usePromptNameValidation = ({
  currentName,
  allPrompts,
  form,
}: UsePromptNameValidationProps) => {
  useEffect(() => {
    if (!currentName || !allPrompts) return;

    const isNewPrompt = !allPrompts
      ?.map((prompt) => prompt.value)
      .includes(currentName);

    if (!isNewPrompt) {
      form.setError("name", { message: "같은 이름의 Prompt가 이미 있습니다." });
    } else {
      const currentError = form.getFieldState("name").error;
      if (currentError?.message === "같은 이름의 Prompt가 이미 있습니다.") {
        form.clearErrors("name");
      }
    }
  }, [currentName, allPrompts, form]);
};
