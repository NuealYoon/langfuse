import preview from "../../../../../.storybook/preview";

import { Table, type AsyncTableData } from "../Table.pure";
import { createItemBadgeTableColumn } from "./createItemBadgeTableColumn.pure";

type Row = {
  type: "GENERATION" | null;
};

const columns = [
  createItemBadgeTableColumn<Row>({
    id: "type",
    accessorFn: (row) => row.type,
    header: "Item Badge",
  }),
];

function ItemBadgeTableColumnStory({ data }: { data: AsyncTableData<Row[]> }) {
  return (
    <Table tableName="item-badge-column-story" columns={columns} data={data} />
  );
}

const meta = preview.meta({
  component: ItemBadgeTableColumnStory,
  parameters: {
    layout: "fullscreen",
  },
});

export const Default = meta.story({
  args: {
    data: {
      status: "success",
      data: [{ type: "GENERATION" }],
    },
  },
});

export const EmptyValue = meta.story({
  name: "Empty Value",
  args: {
    data: {
      status: "success",
      data: [{ type: null }],
    },
  },
});

export const Loading = meta.story({
  args: {
    data: {
      status: "loading",
    },
  },
});
