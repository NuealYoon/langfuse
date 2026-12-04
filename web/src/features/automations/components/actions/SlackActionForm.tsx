import { Input } from "@/src/components/ui/input";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { type UseFormReturn } from "react-hook-form";
import { type ActionDomain, isSlackActionConfig } from "@langfuse/shared";
import { api } from "@/src/utils/api";
import { SlackConnectionCard } from "@/src/features/slack/components/SlackConnectionCard";
import {
  ChannelSelector,
  type SlackChannel,
} from "@/src/features/slack/components/ChannelSelector";

import { SlackTestMessageButton } from "@/src/features/slack/components/SlackTestMessageButton";
import { useState } from "react";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";

interface SlackActionFormProps {
  form: UseFormReturn<any>;
  disabled: boolean;
  projectId: string;
  action?: ActionDomain;
}

export const SlackActionForm: React.FC<SlackActionFormProps> = ({
  form,
  disabled,
  projectId,
  action,
}) => {
  const initialChannelId = form.getValues("slack.channelId") as string;
  const initialChannelName = form.getValues("slack.channelName") as string;
  // Saved private channels aren't in the list for users who can't see them,
  // so the lock icon has to come from the saved config.
  const initialIsPrivate =
    isSlackActionConfig(action?.config) &&
    action.config.channelId === initialChannelId &&
    action.config.isPrivate;
  const [selectedChannel, setSelectedChannel] = useState<SlackChannel | null>(
    initialChannelId && initialChannelName
      ? {
          id: initialChannelId,
          name: initialChannelName,
          isPrivate: initialIsPrivate,
        }
      : null,
  );

  // Get Slack integration status
  const { data: integrationStatus } = api.slack.getIntegrationStatus.useQuery(
    { projectId },
    { enabled: !!projectId },
  );

  // Check user permissions
  const hasAccess = useHasProjectAccess({
    projectId,
    scope: "automations:CUD",
  });

  // Handle channel selection
  const handleChannelSelect = (channel: SlackChannel) => {
    form.setValue("slack.channelId", channel.id);
    form.setValue("slack.channelName", channel.name);
    setSelectedChannel(channel);
  };

  // Handle connection status change
  const handleConnectionChange = (connected: boolean) => {
    if (!connected) {
      // Clear channel selection when disconnected
      form.setValue("slack.channelId", "");
      form.setValue("slack.channelName", "");
      setSelectedChannel(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Slack Connection Card */}
      <SlackConnectionCard
        projectId={projectId}
        disabled={disabled}
        onConnectionChange={handleConnectionChange}
        showConnectButton={true}
      />

      {/* Channel Selection - Only show when connected */}
      {integrationStatus?.isConnected && (
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="slack.channelId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>채널</FormLabel>
                <FormControl>
                  <div className="max-w-md">
                    <ChannelSelector
                      projectId={projectId}
                      selectedChannelId={field.value}
                      selectedChannel={selectedChannel}
                      onChannelSelect={handleChannelSelect}
                      disabled={disabled}
                      placeholder="채널 고르기"
                      showRefreshButton={true}
                    />
                  </div>
                </FormControl>
                <FormDescription>
                  알림을 보낼 Slack 채널을 고르세요. 비공개 채널은 Slack을
                  연결한 사람에게만, 그 사람과 앱이 모두 채널에 들어 있을 때만
                  보입니다. 앱을 초대하는 명령:{" "}
                  <code className="bg-muted rounded px-1 py-0.5">
                    /invite @Langfuse
                  </code>
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Hidden field for channel name */}
          <FormField
            control={form.control}
            name="slack.channelName"
            render={({ field }) => <Input type="hidden" {...field} />}
          />

          {/* Test Message Button - Only show when a channel is selected */}
          {selectedChannel && (
            <div className="flex items-center gap-3 pt-2">
              <SlackTestMessageButton
                projectId={projectId}
                selectedChannel={selectedChannel}
                hasAccess={hasAccess}
                disabled={disabled}
                size="sm"
                buttonText="채널 시험"
                onSuccess={(channelInfo) => {
                  form.setValue("slack.channelId", channelInfo.id);
                  form.setValue(
                    "slack.channelName",
                    channelInfo.name ?? selectedChannel?.name ?? "",
                  );
                  setSelectedChannel((prev) =>
                    prev
                      ? {
                          ...prev,
                          id: channelInfo.id,
                          name: channelInfo.name ?? prev.name,
                          isPrivate: channelInfo.isPrivate ?? prev.isPrivate,
                        }
                      : prev,
                  );
                }}
              />
              <p className="text-muted-foreground text-sm">
                봇이 이 채널에 메시지를 보낼 수 있는지 시험하세요.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
