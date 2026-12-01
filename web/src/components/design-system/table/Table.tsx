/* eslint-disable boundaries/dependencies */
import DocPopup from "@/src/components/layouts/doc-popup";
import { Table as PureTable, type TableProps } from "./Table.pure";

export type { AsyncTableData, TableProps } from "./Table.pure";

export function Table<TData extends object>(props: TableProps<TData>) {
  return <PureTable {...props} headerTooltipComponent={DocPopup} />;
}
