/* eslint-disable @repo/no-length-as-boolean */
import preview from "../../../../../.storybook/preview";

import { Table, type AsyncTableData } from "../Table.pure";
import { createLinkListTableColumn } from "./createLinkListTableColumn.pure";

type Row = {
  isLinkListLoading?: boolean;
  userIds: string[] | null;
};

const columns = [
  createLinkListTableColumn<Row>({
    accessorKey: "userIds",
    header: "User IDs",
    getCell: (userIds, { row }) => {
      if (row.original.isLinkListLoading) return { type: "loading" };
      if (!userIds?.length) return undefined;

      return userIds.map((userId) => ({
        path: `/users/${encodeURIComponent(userId)}`,
        value: userId,
      }));
    },
  }),
];

function LinkListTableColumnStory({ data }: { data: AsyncTableData<Row[]> }) {
  return (
    <Table tableName="link-list-column-story" columns={columns} data={data} />
  );
}

const meta = preview.meta({
  component: LinkListTableColumnStory,
  parameters: {
    layout: "fullscreen",
  },
});

export const Default = meta.story({
  args: {
    data: {
      status: "success",
      data: [{ userIds: ["user-1", "user-2"] }],
    },
  },
});

export const Empty = meta.story({
  args: {
    data: {
      status: "success",
      data: [{ userIds: null }],
    },
  },
});

export const CellLoading = meta.story({
  name: "Cell Loading",
  args: {
    data: {
      status: "success",
      data: [{ isLinkListLoading: true, userIds: null }],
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
