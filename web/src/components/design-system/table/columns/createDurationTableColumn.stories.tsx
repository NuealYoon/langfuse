import preview from "../../../../../.storybook/preview";

import { Table, type AsyncTableData } from "../Table.pure";
import { createDurationTableColumn } from "./createDurationTableColumn.pure";

type Row = {
  latency: number | null;
};

const columns = [
  createDurationTableColumn<Row>({
    id: "latency",
    accessorFn: (row) => row.latency,
    header: "Duration",
  }),
];

function DurationTableColumnStory({ data }: { data: AsyncTableData<Row[]> }) {
  return (
    <Table tableName="duration-column-story" columns={columns} data={data} />
  );
}

const meta = preview.meta({
  component: DurationTableColumnStory,
  parameters: {
    layout: "fullscreen",
  },
});

export const Default = meta.story({
  args: {
    data: {
      status: "success",
      data: [{ latency: 5.25 }],
    },
  },
});

export const Zero = meta.story({
  args: {
    data: {
      status: "success",
      data: [{ latency: 0 }],
    },
  },
});

export const EmptyValue = meta.story({
  name: "Empty Value",
  args: {
    data: {
      status: "success",
      data: [{ latency: null }],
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
