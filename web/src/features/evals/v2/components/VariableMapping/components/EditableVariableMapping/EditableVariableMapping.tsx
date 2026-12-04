/* eslint-disable no-nested-ternary */

import { PrettyJsonView } from "@/src/components/ui/PrettyJsonView";
import { useMemo, useState, type ReactNode } from "react";
import { TriangleAlert } from "@langfuse/icons";

import { MediaReferenceTag } from "@/src/components/ui/media/MediaReferenceTag";
import {
  classifyMediaValue,
  splitStringByMediaReferences,
} from "@/src/components/ui/media/mediaUtils";
import type {
  ActiveVariableMapping,
  VariableFieldState,
} from "@/src/features/evals/v2/types/variableMapping";
import { JsonPathEditor } from "../JsonPathEditor/JsonPathEditor";
import { SampleDataTreeSelector } from "../SampleDataTreeSelector/SampleDataTreeSelector";
import {
  VariableMappingCardShell,
  type VariableDisplay,
  type VariableRenameControls,
} from "../VariableMappingCardShell";
import { VariableMappingBinding } from "../VariableMappingBinding/VariableMappingBinding";
import { buildJsonPathSuggestions } from "@/src/features/evals/v2/fns/variableMapping/buildJsonPathSuggestions";
import { evalVariableColumnLabel } from "@/src/features/evals/v2/fns/variableMapping/evalVariableColumnLabel";
import { extractVariableMappingValue } from "@/src/features/evals/v2/fns/variableMapping/extractVariableMappingValue";
import {
  jsonPathToSegments,
  segmentsToJsonPath,
  type PathSegment,
} from "@/src/features/evals/v2/fns/variableMapping/segmentsToJsonPath";
import {
  deepParseJsonIterative,
  experimentTargetEvalVariableColumns,
} from "@langfuse/shared";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { useEvalOnboardingAnalytics } from "@/src/features/evals/v2/contexts/EvalOnboardingAnalyticsProvider";

const TOOL_CALLS_COLUMN_ID = "toolCalls";

const focusEditingSurface = (element: HTMLDivElement | null) => {
  element?.focus();
};

/**
 * The value a card's mapping resolves to in the sample — a proper viewer
 * (the JSON tree for structured values, clean pre-wrapped text otherwise),
 * no mid-text clamping. Visibility is controlled by the card header's
 * collapse toggle; error/empty notes render as always-visible rows instead.
 */
function MappedValuePreview({ value }: { value: string }) {
  const parsed = useMemo(() => deepParseJsonIterative(value), [value]);
  const isJson = parsed !== null && typeof parsed === "object";
  const mediaSegments = useMemo(() => {
    const descriptor = classifyMediaValue(value);
    return descriptor
      ? [{ type: "media" as const, descriptor }]
      : splitStringByMediaReferences(value);
  }, [value]);
  const hasMedia = mediaSegments.some((segment) => segment.type === "media");

  return (
    <div>
      {isJson ? (
        <div className="max-h-96 overflow-y-auto">
          <PrettyJsonView
            json={parsed}
            currentView="pretty"
            showNullValues
            stickyTopLevelKey={false}
            showObservationTypeBadge={false}
            borderless
          />
        </div>
      ) : hasMedia ? (
        <div
          data-testid="mapped-media-preview"
          className="flex max-h-96 flex-wrap items-center gap-1 overflow-y-auto p-3 text-sm"
        >
          {mediaSegments.map((segment, index) =>
            segment.type === "media" ? (
              <MediaReferenceTag key={index} descriptor={segment.descriptor} />
            ) : (
              <span key={index} className="break-words whitespace-pre-wrap">
                {segment.value}
              </span>
            ),
          )}
        </div>
      ) : (
        <pre className="max-h-96 overflow-y-auto p-3 font-sans text-sm break-words whitespace-pre-wrap">
          {value}
        </pre>
      )}
    </div>
  );
}

function MappingPreviewSurface({
  variable,
  children,
  onEdit,
}: {
  variable: string;
  children: ReactNode;
  onEdit: () => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`{{${variable}}} 연결 바꾸기`}
      title={`{{${variable}}} 연결 바꾸기`}
      className="hover:bg-muted/50 focus-visible:ring-ring cursor-pointer rounded-b-md transition-colors focus-visible:ring-2 focus-visible:outline-hidden focus-visible:ring-inset"
      onClick={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest("[data-media-tag]")
        ) {
          return;
        }
        onEdit();
      }}
      onKeyDown={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest("[data-media-tag]")
        ) {
          return;
        }
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onEdit();
        }
      }}
    >
      {children}
    </div>
  );
}

/**
 * The tree selector as a card body: click a node to bind and close (select
 * semantics), with guidance and the raw-JSONPath entry above the tree —
 * the card header keeps exactly one edit affordance (the pencil).
 */
function TreeSelectorBody({
  variable,
  variableDisplay,
  fieldState,
  segments,
  sourceObject,
  hasMatchingObservations,
  sourceUnavailableMessage,
  onSelect,
  onApplyJsonPath,
}: {
  variable: string;
  variableDisplay?: VariableDisplay;
  fieldState: VariableFieldState;
  segments: PathSegment[] | null;
  sourceObject: Record<string, unknown> | null;
  hasMatchingObservations: boolean;
  sourceUnavailableMessage?: string;
  onSelect: (columnId: string, segments: PathSegment[]) => void;
  onApplyJsonPath: (jsonSelector: string | null) => void;
}) {
  const [pathEditing, setPathEditing] = useState(false);
  const { selectedColumnId } = fieldState;

  // Both the tree and the path suggestions walk the whole sample, so they are
  // memoized against the sample and the selected field rather than the props
  // object the parent rebuilds on every render.
  const roots = useMemo(
    () =>
      experimentTargetEvalVariableColumns.map((column) => ({
        id: column.id,
        label: column.name,
        // Keep the top-level columns selectable without a sample so mappings
        // can still be configured before the first matching event exists.
        value: sourceObject
          ? column.id === TOOL_CALLS_COLUMN_ID
            ? sourceObject[column.id]
            : deepParseJsonIterative(sourceObject[column.id])
          : undefined,
      })),
    [sourceObject],
  );
  const suggestions = useMemo(
    () =>
      sourceObject && selectedColumnId
        ? buildJsonPathSuggestions(
            selectedColumnId === TOOL_CALLS_COLUMN_ID
              ? sourceObject[selectedColumnId]
              : deepParseJsonIterative(sourceObject[selectedColumnId]),
          )
        : [],
    [sourceObject, selectedColumnId],
  );

  if (pathEditing && selectedColumnId) {
    return (
      <JsonPathEditor
        initialPath={fieldState.jsonSelector ?? "$"}
        suggestions={suggestions}
        onApply={onApplyJsonPath}
        onCancel={() => setPathEditing(false)}
      />
    );
  }

  const variableLabel =
    variableDisplay === "stateKey" ? variable : `{{${variable}}}`;
  const treeGuidance = `줄을 누르면 펼쳐집니다. 마우스를 올리고 「쓰기」를 누르면 ${variableLabel}에 연결됩니다.`;

  return (
    <>
      {!sourceObject ? (
        <p className="text-muted-foreground border-b p-3 text-sm">
          {sourceUnavailableMessage ??
            (hasMatchingObservations
              ? "표본 데이터를 불러오는 중…"
              : "지금 규칙에 맞는 Observation이 없습니다. 연결은 정할 수 있지만 JSON 경로는 아직 확인할 수 없습니다.")}
        </p>
      ) : null}
      <div className="flex min-w-0 items-center justify-between gap-2 border-b px-3 py-1.5">
        <p
          className="text-muted-foreground min-w-0 truncate text-xs"
          title={treeGuidance}
        >
          {treeGuidance}
        </p>
        <button
          type="button"
          className="text-muted-foreground hover:text-foreground shrink-0 text-xs underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!selectedColumnId}
          title={
            selectedColumnId
              ? "JSONPath를 직접 입력합니다(필터, 범위 등)"
              : "목록에서 항목을 먼저 고른 뒤 경로를 다듬으세요."
          }
          onClick={() => setPathEditing(true)}
        >
          JSONPath 직접 입력
        </button>
      </div>
      <SampleDataTreeSelector
        variableLabel={variableLabel}
        currentColumnId={selectedColumnId}
        currentSegments={segments}
        roots={roots}
        onSelect={onSelect}
      />
    </>
  );
}

/**
 * One mapping card per variable: header = "{{variable}} 연결된 곳: <crumbs>"
 * with the pencil as the single edit affordance (plus trash), body = the
 * resolved value preview. The pencil or preview body flips the body into the
 * point-at-data tree, where one click binds and closes.
 */
function VariableMappingRow({
  variable,
  variableDisplay,
  unmapped,
  expanded,
  editing,
  rename,
  onExpandedChange,
  onEditingChange,
  fieldState,
  sourceObject,
  hasMatchingObservations,
  unvalidatedSourceColumnIds,
  sourceUnavailableMessage,
  onChange,
  onDelete,
}: {
  variable: string;
  variableDisplay?: VariableDisplay;
  unmapped: boolean;
  expanded: boolean;
  editing: boolean;
  rename?: VariableRenameControls;
  onExpandedChange: (expanded: boolean) => void;
  onEditingChange: (editing: boolean) => void;
  fieldState: VariableFieldState;
  sourceObject: Record<string, unknown> | null;
  hasMatchingObservations: boolean;
  unvalidatedSourceColumnIds: string[];
  sourceUnavailableMessage?: string;
  onChange: (next: VariableFieldState) => void;
  onDelete?: () => void;
}) {
  const capture = usePostHogClientCapture();
  const onboardingAnalytics = useEvalOnboardingAnalytics();
  const segments = useMemo(
    () =>
      fieldState.jsonSelector
        ? jsonPathToSegments(fieldState.jsonSelector)
        : [],
    [fieldState.jsonSelector],
  );

  const columnLabel = evalVariableColumnLabel(fieldState.selectedColumnId);
  const validationUnavailable = fieldState.selectedColumnId
    ? unvalidatedSourceColumnIds.includes(fieldState.selectedColumnId)
    : false;

  const extracted = useMemo(() => {
    if (unmapped || !fieldState.selectedColumnId) return null;
    if (validationUnavailable) return null;
    if (!sourceObject) return null;
    const { value, error } = extractVariableMappingValue(
      sourceObject,
      fieldState.selectedColumnId,
      fieldState.jsonSelector ?? undefined,
    );
    return error
      ? { value: null, error: error.message }
      : { value, error: null };
  }, [unmapped, fieldState, sourceObject, validationUnavailable]);
  const warningMessage =
    extracted?.error ??
    (sourceObject && extracted && !extracted.value
      ? "고른 표본에서 이 연결의 값이 비어 있습니다."
      : null);

  const body = editing ? (
    <TreeSelectorBody
      variable={variable}
      variableDisplay={variableDisplay}
      fieldState={fieldState}
      segments={segments}
      sourceObject={sourceObject}
      hasMatchingObservations={hasMatchingObservations}
      sourceUnavailableMessage={sourceUnavailableMessage}
      onSelect={(columnId, treeSegments) => {
        const jsonSelector = segmentsToJsonPath(treeSegments);
        if (
          columnId !== fieldState.selectedColumnId ||
          jsonSelector !== fieldState.jsonSelector
        ) {
          capture("evaluators:variable_mapping_configured", {
            method: "tree",
          });
          onboardingAnalytics?.completeStep({
            stepName: "variable_mapping_updated",
            method: "tree",
          });
        }
        onChange({
          selectedColumnId: columnId,
          jsonSelector,
        });
        // Select semantics: one click binds and the card flips back;
        // the updated preview is the confirmation.
        onEditingChange(false);
      }}
      onApplyJsonPath={(jsonSelector) => {
        if (jsonSelector !== fieldState.jsonSelector) {
          capture("evaluators:variable_mapping_configured", {
            method: "json_path",
          });
          onboardingAnalytics?.completeStep({
            stepName: "variable_mapping_updated",
            method: "json_path",
          });
        }
        onChange({
          selectedColumnId: fieldState.selectedColumnId,
          jsonSelector,
        });
        onEditingChange(false);
      }}
    />
  ) : !expanded ? null : (
    <MappingPreviewSurface
      variable={variable}
      onEdit={() => onEditingChange(true)}
    >
      {unmapped ? (
        <div className="text-dark-yellow flex w-full items-start gap-1.5 p-3 text-left text-sm">
          <TriangleAlert size="base" __rawClassName="mt-0.5" />
          {`{{${variable}}}이(가) 아직 연결되지 않았습니다. 눌러서 가져올 데이터를 고르세요.`}
        </div>
      ) : !sourceObject ? (
        <p className="text-muted-foreground p-3 text-sm">
          {sourceUnavailableMessage ??
            "가져올 값을 미리 보려면 오른쪽에서 표본을 고르세요."}
        </p>
      ) : validationUnavailable ? (
        <p className="text-muted-foreground p-3 text-sm">
          이 연결을 미리 볼 표본 값이 아직 없습니다.
        </p>
      ) : extracted?.error ? (
        <div className="text-dark-yellow flex items-start gap-1.5 p-3 text-sm">
          <TriangleAlert size="base" __rawClassName="mt-0.5" />
          {extracted.error}
        </div>
      ) : !extracted?.value ? (
        <p className="text-muted-foreground p-3 text-sm italic">
          표본에서 비어 있음
        </p>
      ) : (
        <MappedValuePreview value={extracted.value} />
      )}
    </MappingPreviewSurface>
  );

  return (
    <VariableMappingCardShell
      variable={variable}
      variableDisplay={variableDisplay}
      rename={rename}
      mapping={
        !unmapped && columnLabel ? (
          <VariableMappingBinding
            columnLabel={columnLabel}
            jsonSelector={fieldState.jsonSelector}
          />
        ) : undefined
      }
      isUnmapped={unmapped || !columnLabel}
      warningMessage={warningMessage}
      isExpanded={expanded}
      isEditing={editing}
      onExpandedChange={onExpandedChange}
      onEditingChange={onEditingChange}
      onDelete={onDelete}
    >
      {editing ? (
        <div ref={focusEditingSurface} tabIndex={-1} className="outline-hidden">
          {body}
        </div>
      ) : (
        body
      )}
    </VariableMappingCardShell>
  );
}

export type EditableVariableMappingProps = {
  /** Prompt variables and their current bindings, in prompt order. */
  mappings: Array<{ variable: string; fieldState: VariableFieldState }>;
  activeMapping: ActiveVariableMapping;
  onActiveMappingChange: (activeMapping: ActiveVariableMapping) => void;
  onChangeField: (variable: string, next: VariableFieldState) => void;
  /** Removes the variable from the prompt (trash action on the card). */
  onDeleteVariable?: (variable: string) => void;
  /** The sample observation every variable maps against. */
  sourceObject: Record<string, unknown> | null;
  /** False when the rule matches nothing — drives the empty state. */
  hasMatchingObservations: boolean;
  /** Selected source columns that have no value in this sample and cannot be validated. */
  unvalidatedSourceColumnIds?: string[];
  sourceUnavailableMessage?: string;
  /** Renders names as prompt templates (default) or as state keys. */
  variableDisplay?: VariableDisplay;
  /** Enables renaming in the card header; the name must pass `validateVariableName`. */
  onRenameVariable?: (variable: string, next: string) => void;
  validateVariableName?: (variable: string, next: string) => string | null;
};

export function EditableVariableMapping({
  mappings,
  activeMapping,
  onActiveMappingChange,
  onChangeField,
  onDeleteVariable,
  sourceObject,
  hasMatchingObservations,
  unvalidatedSourceColumnIds = [],
  sourceUnavailableMessage,
  variableDisplay,
  onRenameVariable,
  validateVariableName,
}: EditableVariableMappingProps) {
  return (
    <div data-variable-mapping-root="" className="flex flex-col gap-4">
      {mappings.map((item) => (
        <VariableMappingRow
          key={item.variable}
          variable={item.variable}
          variableDisplay={variableDisplay}
          unmapped={!item.fieldState.selectedColumnId}
          expanded={
            activeMapping?.variable === item.variable &&
            activeMapping.state === "preview"
          }
          editing={
            activeMapping?.variable === item.variable &&
            activeMapping.state === "editing"
          }
          rename={
            onRenameVariable && validateVariableName
              ? {
                  isRenaming:
                    activeMapping?.variable === item.variable &&
                    activeMapping.state === "renaming",
                  onRenamingChange: (renaming) =>
                    onActiveMappingChange(
                      renaming
                        ? { variable: item.variable, state: "renaming" }
                        : null,
                    ),
                  onRename: (next) => onRenameVariable(item.variable, next),
                  validateName: (next) =>
                    validateVariableName(item.variable, next),
                }
              : undefined
          }
          onExpandedChange={(expanded) =>
            onActiveMappingChange(
              expanded ? { variable: item.variable, state: "preview" } : null,
            )
          }
          onEditingChange={(editing) =>
            onActiveMappingChange({
              variable: item.variable,
              state: editing ? "editing" : "preview",
            })
          }
          fieldState={item.fieldState}
          sourceObject={sourceObject}
          hasMatchingObservations={hasMatchingObservations}
          unvalidatedSourceColumnIds={unvalidatedSourceColumnIds}
          sourceUnavailableMessage={sourceUnavailableMessage}
          onChange={(next) => onChangeField(item.variable, next)}
          onDelete={
            onDeleteVariable ? () => onDeleteVariable(item.variable) : undefined
          }
        />
      ))}
    </div>
  );
}
