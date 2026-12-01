import preview from "../../../../../.storybook/preview";

import { Table, type AsyncTableData } from "../Table.pure";
import { createDateTableColumn } from "./createDateTableColumn.pure";

type Row = {
  timestamp: Date | null;
};

function DateTableColumnStory({
  data,
  getPrefix,
}: {
  data: AsyncTableData<Row[]>;
  getPrefix?: (value: Date) => string | null;
}) {
  const columns = [
    createDateTableColumn<Row>({
      id: "timestamp",
      accessorFn: (row) => row.timestamp,
      header: "Date",
      getPrefix,
    }),
  ];

  return <Table tableName="date-column-story" columns={columns} data={data} />;
}

const meta = preview.meta({
  component: DateTableColumnStory,
  parameters: {
    layout: "fullscreen",
  },
});

export const Default = meta.story({
  args: {
    data: {
      status: "success",
      data: [{ timestamp: new Date("2026-01-15T10:30:00.000Z") }],
    },
  },
});

export const EmptyValue = meta.story({
  name: "Empty Value",
  args: {
    data: {
      status: "success",
      data: [{ timestamp: null }],
    },
  },
});

export const WithPrefix = meta.story({
  name: "With Prefix",
  args: {
    data: {
      status: "success",
      data: [{ timestamp: new Date("2026-01-15T10:30:00.000Z") }],
    },
    getPrefix: () => "Started on ",
  },
});

export const Loading = meta.story({
  args: {
    data: {
      status: "loading",
    },
  },
});
