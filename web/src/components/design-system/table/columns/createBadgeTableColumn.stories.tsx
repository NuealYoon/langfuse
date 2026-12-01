import preview from "../../../../../.storybook/preview";

import { Table, type AsyncTableData } from "../Table.pure";
import { createBadgeTableColumn } from "./createBadgeTableColumn.pure";

type Row = {
  environment: string | null;
  status: "success" | "error";
};

const columns = [
  createBadgeTableColumn<Row>({
    id: "environment",
    accessorFn: (row) => row.environment,
    header: "Badge",
  }),
  createBadgeTableColumn<Row>({
    range: "semantic",
    accessorKey: "status",
    header: "Semantic badge",
    getBadge: (status) => ({
      value: status,
      variant: status === "success" ? "success" : "error",
    }),
  }),
];

function BadgeTableColumnStory({ data }: { data: AsyncTableData<Row[]> }) {
  return <Table tableName="badge-column-story" columns={columns} data={data} />;
}

const meta = preview.meta({
  component: BadgeTableColumnStory,
  parameters: {
    layout: "fullscreen",
  },
});

export const Default = meta.story({
  args: {
    data: {
      status: "success",
      data: [{ environment: "production", status: "success" }],
    },
  },
});

export const EmptyValue = meta.story({
  name: "Empty Value",
  args: {
    data: {
      status: "success",
      data: [{ environment: null, status: "error" }],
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
