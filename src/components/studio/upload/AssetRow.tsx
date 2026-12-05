import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { mediaUrl } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { formatBytes } from "@/lib/studio";
import type { Asset } from "@/types/academy";
import { IconButton } from "../common/IconButton";
import { StatusBadge } from "../common/StatusBadge";

const KIND_ICON = { video: "movie", audio: "graphic_eq", pdf: "picture_as_pdf", image: "image" } as const;

/** Images preview inline; video and PDF open their signed preview URL in a new tab. */
export function AssetRow({ asset, onDelete }: { asset: Asset; onDelete: () => void }) {
  const url = mediaUrl(asset.previewUrl);
  return (
    <tr className="hover:bg-surface-level-2/50 align-middle">
      <td className="py-space-sm px-space-md">
        <div className="relative w-20 h-14 rounded-lg overflow-hidden bg-surface-level-2 flex items-center justify-center text-text-muted">
          {asset.kind === "image" && url ? <Image alt={asset.originalName} className="object-cover" fill sizes="80px" src={url} unoptimized /> : <Icon className="text-[28px]" name={KIND_ICON[asset.kind]} />}
        </div>
      </td>
      <td className="py-space-sm px-space-md max-w-xs">
        <div className="font-label-interactive text-label-interactive text-text-primary truncate">{asset.originalName}</div>
        <div className="font-label-code text-[11px] text-text-muted">{asset.mime}</div>
      </td>
      <td className="py-space-sm px-space-md font-label-code text-label-code text-text-secondary capitalize">{asset.kind}</td>
      <td className="py-space-sm px-space-md font-label-code text-label-code text-text-secondary whitespace-nowrap">{formatBytes(asset.size)}</td>
      <td className="py-space-sm px-space-md"><StatusBadge status={asset.status} /></td>
      <td className="py-space-sm px-space-md font-label-code text-label-code text-text-secondary whitespace-nowrap">{formatDate(asset.createdAt)}</td>
      <td className="py-space-sm px-space-md">
        <div className="flex items-center justify-end">
          {url && (
            <a aria-label="Open file" className="p-1.5 rounded text-text-muted hover:text-text-primary hover:bg-surface-level-2" href={url} rel="noreferrer" target="_blank">
              <Icon className="text-[18px]" name="open_in_new" />
            </a>
          )}
          <IconButton danger icon="delete" label="Delete file" onClick={onDelete} />
        </div>
      </td>
    </tr>
  );
}
