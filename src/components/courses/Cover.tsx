import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { mediaUrl } from "@/lib/api";

interface CoverProps {
  src: string | null;
  alt: string;
  sizes: string;
  /** Placeholder glyph when the item has no cover. */
  icon?: string;
  className?: string;
  priority?: boolean;
}

/** Fills its (relatively positioned) parent with the cover image, or a placeholder block when there is none. */
export function Cover({ src, alt, sizes, icon = "school", className, priority }: CoverProps) {
  const url = mediaUrl(src);
  if (!url) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-surface-level-2">
        <Icon className="text-primary/60 text-[48px]" name={icon} />
      </div>
    );
  }
  return <Image alt={alt} className={className ?? "object-cover"} fill priority={priority} sizes={sizes} src={url} />;
}
