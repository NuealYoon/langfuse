/* eslint-disable boundaries/dependencies */
import { type RowData } from "@tanstack/react-table";

import { IOTableCell } from "@/src/components/design-system/table/components/IOTableCell/IOTableCell";
import { ConnectedIOTableCell } from "@/src/components/table/ConnectedIOTableCell";
import { useBoundRowHeightIO } from "@/src/components/table/data-table-row-height-switch";
import {
  createIOTableColumn as createPureIOTableColumn,
  type IOColumnCellProps,
} from "./createIOTableColumn.pure";

function IOColumnCell({
  compact = false,
  data,
  enableExpandOnHover = false,
  followRowHeight = true,
  isLoading = false,
  renderMediaReference,
  singleLine = false,
}: IOColumnCellProps) {
  // The column paints input/output color on the table cell. The inner preview
  // stays uncolored so the two backgrounds do not stack.
  const bound = useBoundRowHeightIO(
    followRowHeight,
    singleLine,
    enableExpandOnHover,
  );
  const cellProps = {
    enableExpandOnHover: bound.enableExpandOnHover,
    singleLine: bound.singleLine,
    size: compact ? ("compact" as const) : ("default" as const),
  };

  if (renderMediaReference) {
    return isLoading ? (
      <IOTableCell
        {...cellProps}
        isLoading
        renderMediaReference={renderMediaReference}
      />
    ) : (
      <IOTableCell
        {...cellProps}
        data={data}
        renderMediaReference={renderMediaReference}
      />
    );
  }

  return isLoading ? (
    <ConnectedIOTableCell
      {...cellProps}
      followRowHeight={followRowHeight}
      isLoading
    />
  ) : (
    <ConnectedIOTableCell
      {...cellProps}
      data={data}
      followRowHeight={followRowHeight}
    />
  );
}

export function createIOTableColumn<TData extends RowData, TValue = unknown>(
  options: Parameters<typeof createPureIOTableColumn<TData, TValue>>[0],
) {
  return createPureIOTableColumn<TData, TValue>(options, IOColumnCell);
}
