import { SkeletonText } from "@/src/components/design-system/SkeletonText/SkeletonText.pure";
import { type CellContext, type RowData } from "@tanstack/react-table";

import {
  TextLink,
  type TextLinkIconProps,
} from "@/src/components/design-system/TextLink/TextLink.pure";
import { EmptyValue } from "@/src/components/design-system/table/components/EmptyValue/EmptyValue.pure";
import {
  createTableColumn,
  type TableColumnOptions,
} from "./utils/createTableColumn.pure";

type LinkTableColumnProps = Pick<
  React.ComponentProps<typeof TextLink>,
  "path" | "value" | "title" | "onClick"
> &
  TextLinkIconProps;

export function createLinkTableColumn<TData extends RowData, TValue = string>({
  getCell,
  ...options
}: TableColumnOptions<TData, TValue> & {
  getCell: (
    value: TValue | null | undefined,
    context: CellContext<TData, TValue | null | undefined>,
  ) =>
    | { type: "loading" }
    | { type: "empty" }
    | { type: "text"; value: string }
    | { type: "link"; props: LinkTableColumnProps }
    | undefined;
}) {
  return createTableColumn<TData, TValue>({
    ...options,
    loadingCell: <SkeletonText length={14} />,
    renderCell: (value, context) => {
      const cell = getCell(value, context);
      if (!cell) return null;
      if (cell.type === "loading") return <SkeletonText length={14} />;
      if (cell.type === "empty") return <EmptyValue />;
      if (cell.type === "text") return <span>{cell.value}</span>;

      return (
        <TextLink
          {...cell.props}
          title={cell.props.title ?? cell.props.value}
        />
      );
    },
  });
}
