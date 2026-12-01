/* eslint-disable boundaries/dependencies */
import type { ComponentProps } from "react";
import { JSONView } from "@/src/components/ui/CodeJsonViewer";
import { IOTableCell as PureIOTableCell } from "./IOTableCell.pure";

export type {
  IOTableCellMediaRenderer,
  IOTableCellVariant,
} from "./IOTableCell.pure";

export function IOTableCell(props: ComponentProps<typeof PureIOTableCell>) {
  return <PureIOTableCell {...props} jsonViewComponent={JSONView} />;
}
