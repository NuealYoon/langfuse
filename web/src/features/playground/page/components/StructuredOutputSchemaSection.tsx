/* eslint-disable @repo/component-file-structure */
import React, { useCallback, useEffect } from "react";

import { usePlaygroundContext } from "@/src/features/playground/page/context/PlaygroundProvider";
import { Button } from "@/src/components/ui/button";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { PlusIcon, PencilIcon, MinusCircle, BoxIcon } from "@langfuse/icons";
import { type LlmSchema } from "@langfuse/shared";
import { api } from "@/src/utils/api";
import useProjectIdFromURL from "@/src/hooks/useProjectIdFromURL";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/src/components/ui/command";
import { type PlaygroundSchema } from "@/src/features/playground/page/types";

export type StructuredOutputSchemaDialogRequest = {
  existingLlmSchema?: LlmSchema;
  defaultValues?: {
    name: string;
    description: string;
    schema: string;
  };
  onSave: (llmSchema: LlmSchema) => void;
  onDelete?: (llmSchema: LlmSchema) => void;
};

type StructuredOutputSchemaProps = {
  onOpenSchemaDialog: (request: StructuredOutputSchemaDialogRequest) => void;
};

// Popover content component for use in CollapsibleSection action buttons
export const StructuredOutputSchemaPopover = ({
  onOpenSchemaDialog,
}: StructuredOutputSchemaProps) => {
  const { structuredOutputSchema, setStructuredOutputSchema } =
    usePlaygroundContext();
  const projectId = useProjectIdFromURL();

  const { data: savedSchemas = [] } = api.llmSchemas.getAll.useQuery(
    {
      projectId: projectId as string,
    },
    {
      enabled: Boolean(projectId),
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  );

  const isSchemaSaved = useCallback(
    (schema: PlaygroundSchema) => {
      return savedSchemas.some(
        (savedSchema) =>
          savedSchema.id === schema.id &&
          savedSchema.description === schema.description &&
          JSON.stringify(savedSchema.schema) === JSON.stringify(schema.schema),
      );
    },
    [savedSchemas],
  );

  const handleSelectSchema = (selectedLLMSchema: LlmSchema) => {
    if (
      structuredOutputSchema &&
      structuredOutputSchema.id === selectedLLMSchema.id
    ) {
      // Schema already selected, just update it
      setStructuredOutputSchema({
        ...structuredOutputSchema,
        name: selectedLLMSchema.name,
        description: selectedLLMSchema.description,
        schema: selectedLLMSchema.schema as Record<string, unknown>,
        existingLlmSchema: selectedLLMSchema,
      });
    } else if (
      structuredOutputSchema &&
      structuredOutputSchema.name === selectedLLMSchema.name &&
      !isSchemaSaved(structuredOutputSchema)
    ) {
      // Replace unsaved schema with same name
      setStructuredOutputSchema({
        id: selectedLLMSchema.id,
        name: selectedLLMSchema.name,
        description: selectedLLMSchema.description,
        schema: selectedLLMSchema.schema as Record<string, unknown>,
        existingLlmSchema: selectedLLMSchema,
      });
    } else {
      // New schema
      const newPlaygroundSchema: PlaygroundSchema = {
        id: selectedLLMSchema.id,
        name: selectedLLMSchema.name,
        description: selectedLLMSchema.description,
        schema: selectedLLMSchema.schema as Record<string, unknown>,
        existingLlmSchema: selectedLLMSchema,
      };
      setStructuredOutputSchema(newPlaygroundSchema);
    }
  };

  const handleRemoveSchema = () => {
    setStructuredOutputSchema(null);
  };

  return (
    <Command className="flex flex-col">
      <CommandInput
        placeholder="스키마 찾기..."
        className="h-8 border-none py-1 pr-1 pl-6 focus:ring-0 focus:ring-offset-0"
      />
      <CommandList className="max-h-[300px] overflow-y-auto">
        <CommandEmpty>찾은 스키마가 없습니다.</CommandEmpty>
        <CommandGroup>
          {savedSchemas.map((schema) => (
            <CommandItem
              key={schema.id}
              value={schema.name}
              onSelect={() => handleSelectSchema(schema)}
              className="flex items-center justify-between px-1 py-2"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <BoxIcon size="base" color="muted" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold" title={schema.name}>
                    {schema.name}
                  </div>
                  <div className="text-muted-foreground line-clamp-1 text-xs">
                    {schema.description}
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="ml-2 h-7 w-7 shrink-0"
                aria-label={`스키마 ${schema.name} 고치기`}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenSchemaDialog({
                    existingLlmSchema: schema,
                    onSave: handleSelectSchema,
                    onDelete: () => handleRemoveSchema(),
                  });
                }}
              >
                <PencilIcon size="base" color="default" />
              </Button>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
      </CommandList>
      <div className="mt-auto p-1">
        <Button
          variant="outline"
          size="default"
          className="w-full"
          onClick={() => onOpenSchemaDialog({ onSave: handleSelectSchema })}
        >
          <PlusIcon size="base" color="default" __rawClassName="mr-2" />
          스키마 새로 만들기
        </Button>
      </div>
    </Command>
  );
};

// Main component for embedding in CollapsibleSection content
export const StructuredOutputSchemaSection = ({
  onOpenSchemaDialog,
}: StructuredOutputSchemaProps) => {
  const { structuredOutputSchema, setStructuredOutputSchema } =
    usePlaygroundContext();
  const projectId = useProjectIdFromURL();

  const { data: savedSchemas = [] } = api.llmSchemas.getAll.useQuery(
    {
      projectId: projectId as string,
    },
    {
      enabled: Boolean(projectId),
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  );

  const isSchemaSaved = useCallback(
    (schema: PlaygroundSchema) => {
      return savedSchemas.some(
        (savedSchema) =>
          savedSchema.id === schema.id &&
          savedSchema.description === schema.description &&
          JSON.stringify(savedSchema.schema) === JSON.stringify(schema.schema),
      );
    },
    [savedSchemas],
  );

  useEffect(() => {
    if (structuredOutputSchema && !structuredOutputSchema.existingLlmSchema) {
      const matchingSavedSchema = savedSchemas.find(
        (savedSchema) => savedSchema.name === structuredOutputSchema.name,
      );

      if (matchingSavedSchema) {
        setStructuredOutputSchema({
          ...structuredOutputSchema,
          id: matchingSavedSchema.id,
          existingLlmSchema: matchingSavedSchema,
        });
      }
    }
  }, [savedSchemas, structuredOutputSchema, setStructuredOutputSchema]);

  const handleSelectSchema = (selectedLLMSchema: LlmSchema) => {
    if (
      structuredOutputSchema &&
      structuredOutputSchema.id === selectedLLMSchema.id
    ) {
      // Schema already selected, just update it
      setStructuredOutputSchema({
        ...structuredOutputSchema,
        name: selectedLLMSchema.name,
        description: selectedLLMSchema.description,
        schema: selectedLLMSchema.schema as Record<string, unknown>,
        existingLlmSchema: selectedLLMSchema,
      });
    } else if (
      structuredOutputSchema &&
      structuredOutputSchema.name === selectedLLMSchema.name &&
      !isSchemaSaved(structuredOutputSchema)
    ) {
      // Replace unsaved schema with same name
      setStructuredOutputSchema({
        id: selectedLLMSchema.id,
        name: selectedLLMSchema.name,
        description: selectedLLMSchema.description,
        schema: selectedLLMSchema.schema as Record<string, unknown>,
        existingLlmSchema: selectedLLMSchema,
      });
    } else {
      // New schema
      const newPlaygroundSchema: PlaygroundSchema = {
        id: selectedLLMSchema.id,
        name: selectedLLMSchema.name,
        description: selectedLLMSchema.description,
        schema: selectedLLMSchema.schema as Record<string, unknown>,
        existingLlmSchema: selectedLLMSchema,
      };
      setStructuredOutputSchema(newPlaygroundSchema);
    }
  };

  const handleRemoveSchema = () => {
    setStructuredOutputSchema(null);
  };

  const openAttachedSchema = () => {
    if (!structuredOutputSchema) return;

    onOpenSchemaDialog({
      existingLlmSchema: structuredOutputSchema.existingLlmSchema,
      defaultValues: !isSchemaSaved(structuredOutputSchema)
        ? {
            name: structuredOutputSchema.name,
            description: structuredOutputSchema.description,
            schema: JSON.stringify(structuredOutputSchema.schema, null, 2),
          }
        : undefined,
      onSave: handleSelectSchema,
      onDelete: () => handleRemoveSchema(),
    });
  };

  return (
    <ScrollArea className="max-h-[min(45vh,18rem)]">
      {!structuredOutputSchema ? (
        <div className="flex h-16 flex-col items-center justify-center p-4 text-center">
          <p className="text-muted-foreground text-xs">
            정한 스키마가 없습니다.
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          <div
            className="bg-background hover:bg-accent/50 relative cursor-pointer rounded-md border p-2 pr-10 transition-colors duration-200"
            onClick={openAttachedSchema}
          >
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-2 right-3 h-6 w-6 p-0"
              aria-label={`스키마 ${structuredOutputSchema.name} 빼기`}
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                handleRemoveSchema();
              }}
            >
              <MinusCircle size="base" color="default" />
            </Button>
            <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-1">
              <BoxIcon size="base" color="muted" __rawClassName="mt-0.5" />
              <div className="min-w-0">
                <h3
                  className="truncate text-sm font-bold"
                  title={structuredOutputSchema.name}
                >
                  {structuredOutputSchema.name}
                </h3>
                {!isSchemaSaved(structuredOutputSchema) ? (
                  <span className="bg-muted text-muted-foreground mt-1 inline-flex rounded px-1 py-0.5 text-xs">
                    저장 안 됨
                  </span>
                ) : null}
              </div>
              <p
                className="text-muted-foreground col-start-2 line-clamp-2 text-xs break-words"
                title={structuredOutputSchema.description}
              >
                {structuredOutputSchema.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </ScrollArea>
  );
};
