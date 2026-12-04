import { type EntityTitleTabsProps } from "@/src/components/EntityTitleTabs";

export function getTraceScopeTabs({
  value,
  canSelectSession,
  onValueChange,
}: {
  value: "trace" | "session";
  canSelectSession: boolean;
  onValueChange: (value: "trace" | "session") => void;
}): EntityTitleTabsProps {
  return {
    label: "Trace를 보는 범위",
    value,
    options: [
      { value: "trace", label: "Trace", itemType: "TRACE" },
      {
        value: "session",
        label: "Session",
        itemType: "SESSION",
        disabled: !canSelectSession,
        disabledReason:
          "Session을 보려면 프로젝트 권한이 있고 Trace가 Session에 속해야 합니다.",
      },
    ],
    onValueChange: (next) => {
      if (next === "trace" || next === "session") onValueChange(next);
    },
  };
}
