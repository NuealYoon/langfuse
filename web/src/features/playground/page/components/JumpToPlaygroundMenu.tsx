import { Terminal } from "@langfuse/icons";

import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/src/components/ui/dropdown-menu";
import { Switch } from "@/src/components/design-system/Switch/Switch";

export type JumpToPlaygroundAction = "fresh" | "existing";

type JumpToPlaygroundMenuProps = {
  onPlaygroundAction: (action: JumpToPlaygroundAction) => void;
} & (
  | {
      source: "prompt";
    }
  | {
      source: "generation";
      includeOutput: boolean;
      onIncludeOutputChange: (includeOutput: boolean) => void;
    }
);

export function JumpToPlaygroundMenu({
  onPlaygroundAction,
  ...props
}: JumpToPlaygroundMenuProps) {
  return (
    <>
      <DropdownMenuItem onSelect={() => onPlaygroundAction("fresh")}>
        <Terminal size="base" color="default" __rawClassName="mr-2" />
        새로 시험해 보기
      </DropdownMenuItem>
      <DropdownMenuItem onSelect={() => onPlaygroundAction("existing")}>
        <Terminal size="base" color="default" __rawClassName="mr-2" />
        열려 있는 시험해 보기에 추가
      </DropdownMenuItem>
      {props.source === "generation" && (
        <>
          <DropdownMenuSeparator />
          <div className="flex items-center justify-between px-2 py-1.5">
            <span className="text-sm">출력도 넣기</span>
            <Switch
              checked={props.includeOutput}
              onCheckedChange={props.onIncludeOutputChange}
            />
          </div>
        </>
      )}
    </>
  );
}
