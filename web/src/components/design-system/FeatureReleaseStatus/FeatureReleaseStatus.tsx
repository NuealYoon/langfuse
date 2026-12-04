import { BadgeShell } from "@/src/components/design-system/Badge/Badge";

const RELEASE_STATUSES = {
  beta: { text: "베타", color: "info" },
  new: { text: "새 기능", color: "success" },
  internal: { text: "내부용", color: "amber" },
  "coming-soon": { text: "준비 중", color: "filled" },
  legacy: { text: "이전 방식", color: "filled" },
} as const;

type FeatureReleaseStatusProps = {
  status: keyof typeof RELEASE_STATUSES;
};

/**
 * Where a feature is in its release: Beta, New, Internal (staff only),
 * Coming soon, Legacy. One size; fixed colour and caps per status. Not for the state
 * of a running thing (Failing, Healthy): that is a status `Badge`.
 */
export function FeatureReleaseStatus({ status }: FeatureReleaseStatusProps) {
  const { text, color } = RELEASE_STATUSES[status];
  return (
    <BadgeShell color={color} size="sm">
      <span className="uppercase">{text}</span>
    </BadgeShell>
  );
}
