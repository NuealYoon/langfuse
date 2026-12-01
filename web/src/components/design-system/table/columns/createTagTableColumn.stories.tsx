import preview from "../../../../../.storybook/preview";

import { Table, type AsyncTableData } from "../Table.pure";
import { createTagTableColumn } from "./createTagTableColumn.pure";

type Row = {
  environment: string | null;
};

const columns = [
  createTagTableColumn<Row>({
    accessorKey: "environment",
    header: "Environment",
  }),
];

function TagTableColumnStory({ data }: { data: AsyncTableData<Row[]> }) {
  return <Table tableName="tag-column-story" columns={columns} data={data} />;
}

const meta = preview.meta({
  component: TagTableColumnStory,
  parameters: {
    layout: "fullscreen",
  },
});

export const Default = meta.story({
  args: {
    data: {
      status: "success",
      data: [{ environment: "production" }],
    },
  },
});

export const EmptyValue = meta.story({
  name: "Empty Value",
  args: {
    data: {
      status: "success",
      data: [{ environment: null }],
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
