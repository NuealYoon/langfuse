import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/src/utils/tailwind.pure";

const wordmarkVariants = cva("w-auto max-w-none", {
  variants: {
    size: {
      sm: "h-6",
      md: "h-7",
      lg: "h-10",
    },
  },
  defaultVariants: {
    size: "lg",
  },
});

type LangfuseWordmarkProps = VariantProps<typeof wordmarkVariants> & {
  basePath?: string;
  /** Pass `""` when a visible heading next to the wordmark already names it. */
  alt?: string;
};

/** Full "Langfuse by ClickHouse" wordmark that follows the light/dark theme. */
export const LangfuseWordmark = ({
  basePath = "",
  size,
  alt = "Langfuse by ClickHouse",
}: LangfuseWordmarkProps) => {
  return (
    <>
      <img
        src={`${basePath}/langfuse-by-clickhouse.svg`}
        alt={alt}
        className={cn(wordmarkVariants({ size }), "block dark:hidden")}
      />
      <img
        src={`${basePath}/langfuse-by-clickhouse-white.svg`}
        alt={alt}
        className={cn(wordmarkVariants({ size }), "hidden dark:block")}
      />
    </>
  );
};
