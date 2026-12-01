type LangfuseIconProps = {
  basePath?: string;
  size?: 14 | 16 | 24 | 28 | 32 | 42;
  /** Pass `""` when a visible heading next to the icon already names it. */
  alt?: string;
};

export const LangfuseIcon = ({
  basePath = "",
  size = 32,
  alt = "Langfuse",
}: LangfuseIconProps) => (
  <img src={`${basePath}/icon.svg`} width={size} height={size} alt={alt} />
);
