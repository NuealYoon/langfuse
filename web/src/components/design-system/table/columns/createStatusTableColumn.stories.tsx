import preview from "../../../../../.storybook/preview";

import { Table, type AsyncTableData } from "../Table.pure";
import { createStatusTableColumn } from "./createStatusTableColumn.pure";

type Row = {
  status: string | null;
  isStatusLoading?: boolean;
};

function StatusTableColumnStory({
  data,
  isLive = true,
  emptyValue,
}: {
  data: AsyncTableData<Row[]>;
  isLive?: boolean;
  emptyValue?: string;
}) {
  const columns = [
    createStatusTableColumn<Row, string>({
      accessorKey: "status",
      header: "Status",
      getStatus: (status, { row }) =>
        row.original.isStatusLoading
          ? { type: "loading" }
          : (status ?? undefined),
      isLive,
      emptyValue,
    }),
  ];

  return (
    <Table tableName="status-column-story" columns={columns} data={data} />
  );
}

const meta = preview.meta({
  component: StatusTableColumnStory,
  parameters: {
    layout: "fullscreen",
  },
});

export const Default = meta.story({
  args: {
    data: {
      status: "success",
      data: [{ status: "running" }],
    },
  },
});

export const NotLive = meta.story({
  name: "Not Live",
  args: {
    data: {
      status: "success",
      data: [{ status: "completed" }],
    },
    isLive: false,
  },
});

export const EmptyValue = meta.story({
  name: "Empty Value",
  args: {
    data: {
      status: "success",
      data: [{ status: null }],
    },
    emptyValue: "-",
  },
});

export const UnknownStatus = meta.story({
  name: "Unknown Status",
  args: {
    data: {
      status: "success",
      data: [{ status: "legacy-status" }],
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

export const MappedValueLoading = meta.story({
  name: "Mapped Value Loading",
  args: {
    data: {
      status: "success",
      data: [
        { status: "pending-metrics", isStatusLoading: true },
        { status: "error" },
      ],
    },
  },
});
