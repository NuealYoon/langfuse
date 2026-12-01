import preview from "../../../../../.storybook/preview";

import { Table, type AsyncTableData } from "../Table.pure";
import { type RowHeight } from "@/src/components/table/data-table-row-height-switch";
import { createTagsTableColumn } from "./createTagsTableColumn.pure";

type Row = {
  tags: string[];
};

function TagsTableColumnStory({
  data,
  shouldWrap,
}: {
  data: AsyncTableData<Row[]>;
  shouldWrap: boolean;
}) {
  const columns = [
    createTagsTableColumn<Row>({
      id: "tags",
      accessorFn: (row) => row.tags,
      header: "Tags",
      shouldWrap,
    }),
  ];

  // Inside a data table the row height decides wrapping. Large wraps; Small does not.
  const rowHeight: RowHeight = shouldWrap ? "l" : "s";
  return (
    <Table
      tableName="tags-column-story"
      columns={columns}
      data={data}
      rowHeight={rowHeight}
    />
  );
}

const meta = preview.meta({
  component: TagsTableColumnStory,
  parameters: {
    layout: "fullscreen",
  },
});

export const Default = meta.story({
  args: {
    data: {
      status: "success",
      data: [{ tags: ["production", "customer-facing"] }],
    },
    shouldWrap: true,
  },
});

export const WithoutWrapping = meta.story({
  name: "Without Wrapping",
  args: {
    data: {
      status: "success",
      data: [{ tags: ["production", "customer-facing"] }],
    },
    shouldWrap: false,
  },
});

export const EmptyValue = meta.story({
  name: "Empty Value",
  args: {
    data: {
      status: "success",
      data: [{ tags: [] }],
    },
    shouldWrap: true,
  },
});

export const Loading = meta.story({
  args: {
    data: {
      status: "loading",
    },
    shouldWrap: true,
  },
});
