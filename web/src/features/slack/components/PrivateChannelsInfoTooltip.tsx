import { Info } from "@langfuse/icons";
import { IconButton } from "@/src/components/design-system/IconButton/IconButton";
import { Tooltip } from "@/src/components/design-system/Tooltip/Tooltip";

export const PrivateChannelsInfoTooltip = () => (
  <Tooltip label="비공개 채널은 이 프로젝트에 Slack을 연결한 사람에게만, 그 사람이 들어 있는 것만 보입니다. 내 비공개 채널을 보려면 Slack을 다시 연결하세요.">
    {({ getTriggerProps }) => (
      <IconButton
        {...getTriggerProps()}
        icon={Info}
        label="비공개 채널 안내"
        size="sm"
        variant="ghost"
      />
    )}
  </Tooltip>
);
