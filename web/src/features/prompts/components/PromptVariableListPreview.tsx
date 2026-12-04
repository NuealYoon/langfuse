import { BadgeShell } from "@/src/components/design-system/Badge/Badge";

export const PromptVariableListPreview = ({
  variables,
}: {
  variables: string[];
}) => {
  return (
    <div>
      <p className="text-foreground-secondary mb-2 text-xs">쓸 수 있는 변수:</p>
      <div className="flex min-h-6 flex-wrap gap-2">
        {variables.map((variable) => (
          <BadgeShell key={variable} size="md">
            {variable}
          </BadgeShell>
        ))}
      </div>
    </div>
  );
};
