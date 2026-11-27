import type { OpenCocIconSrc } from "@/lib/openCocIcons";

export function OpenCocIcon({
  src,
  size = 24,
  className,
  alt = "",
}: {
  src: OpenCocIconSrc | string;
  size?: number;
  className?: string;
  alt?: string;
}) {
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={className ? `figma-open-coc-asset-icon ${className}` : "figma-open-coc-asset-icon"}
      draggable={false}
    />
  );
}
