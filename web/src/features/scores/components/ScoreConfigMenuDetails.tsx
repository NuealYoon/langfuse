import { type ScoreConfigDataType } from "@langfuse/shared";
import { formatScoreRange } from "@/src/features/scores/lib/helpers";

const scoreDataTypeLabels = {
  NUMERIC: "숫자",
  CATEGORICAL: "분류",
  BOOLEAN: "참 · 거짓",
  TEXT: "글",
} satisfies Record<ScoreConfigDataType, string>;

export function ScoreConfigMenuDetails({
  config,
}: {
  config: {
    name: string;
    dataType: ScoreConfigDataType;
    description?: string | null;
    minValue?: number | null;
    maxValue?: number | null;
    categories?: { label: string }[] | null;
  };
}) {
  const description = config.description?.trim();
  const range = formatScoreRange(config.minValue, config.maxValue);
  const categoryLabels =
    (config.categories ?? []).map((category) => category.label).join(" · ") ||
    "없음";
  const scale = {
    NUMERIC: {
      label: "범위",
      value: range === "숫자를 적으세요" ? "아무 숫자" : range,
    },
    TEXT: { label: "입력", value: "자유로운 글" },
    CATEGORICAL: { label: "분류", value: categoryLabels },
    BOOLEAN: { label: "분류", value: categoryLabels },
  }[config.dataType];

  return (
    <div className="ph-no-capture flex flex-col gap-1.5 text-xs">
      <p className="text-foreground font-bold wrap-break-word">{config.name}</p>
      <p
        className={
          description ? "whitespace-pre-line" : "text-muted-foreground italic"
        }
      >
        {description || "설명 없음"}
      </p>
      <dl className="text-muted-foreground grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 border-t pt-1.5">
        <dt>종류</dt>
        <dd className="text-foreground">
          {scoreDataTypeLabels[config.dataType]}
        </dd>
        <dt>{scale.label}</dt>
        <dd className="text-foreground">{scale.value}</dd>
      </dl>
    </div>
  );
}
