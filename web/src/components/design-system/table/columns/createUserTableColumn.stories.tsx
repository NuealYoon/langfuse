import { expect, within } from "storybook/test";

import preview from "../../../../../.storybook/preview";

import { Table, type AsyncTableData } from "../Table.pure";
import { createUserTableColumn } from "./createUserTableColumn.pure";

type Row = {
  isUserLoading?: boolean;
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
};

const avatarColumns = [
  createUserTableColumn<Row>({
    accessorKey: "user",
    header: "User",
    variant: "avatar",
    getUser: (user, { row }) => {
      if (row.original.isUserLoading) return { type: "loading" };
      if (!user) return undefined;

      return { type: "user", user };
    },
  }),
];

const textColumns = [
  createUserTableColumn<Row>({
    accessorKey: "user",
    header: "User",
    variant: "text",
    emptyValue: "API",
  }),
];

function UserTableColumnStory({
  data,
  variant,
}: {
  data: AsyncTableData<Row[]>;
  variant: "avatar" | "text";
}) {
  return (
    <Table
      tableName="user-column-story"
      columns={variant === "avatar" ? avatarColumns : textColumns}
      data={data}
    />
  );
}

const meta = preview.meta({
  component: UserTableColumnStory,
  parameters: {
    layout: "fullscreen",
  },
});

export const Default = meta.story({
  args: {
    variant: "avatar",
    data: {
      status: "success",
      data: [
        {
          user: {
            name: "Ada Lovelace",
            email: "ada@example.com",
            image: null,
          },
        },
      ],
    },
  },
});

export const TextOnly = meta.story({
  name: "Text Only",
  args: {
    variant: "text",
    data: {
      status: "success",
      data: [
        {
          user: {
            name: null,
            email: "ada@example.com",
            image: null,
          },
        },
      ],
    },
  },
});

export const EmptyValue = meta.story({
  name: "Empty Value",
  args: {
    variant: "avatar",
    data: {
      status: "success",
      data: [{ user: {} }],
    },
  },
});

export const AbsentUser = meta.story({
  name: "Absent User",
  args: {
    variant: "avatar",
    data: {
      status: "success",
      data: [{ user: null }],
    },
  },
});

export const CellLoading = meta.story({
  name: "Cell Loading",
  args: {
    variant: "avatar",
    data: {
      status: "success",
      data: [{ isUserLoading: true, user: null }],
    },
  },
});

export const Loading = meta.story({
  args: {
    variant: "avatar",
    data: {
      status: "loading",
    },
  },
});

export const DefaultPlaceholders = meta.story({
  name: "(Test) Default Placeholders",
  args: {
    variant: "avatar",
    data: {
      status: "success",
      data: [{ user: null }, { user: {} }],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [absentRow, unknownRow] = canvas.getAllByRole("row").slice(1);

    await expect(within(absentRow).getByText("No value")).toBeInTheDocument();
    await expect(
      within(unknownRow).getByTitle("Unknown user"),
    ).toBeInTheDocument();
  },
});
