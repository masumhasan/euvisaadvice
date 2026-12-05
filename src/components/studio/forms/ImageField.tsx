"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { imageSrc } from "@/lib/studio";
import { AssetUploader } from "../upload/AssetUploader";

interface Props {
  assetId: string | null;
  onChange: (assetId: string | null) => void;
  label?: string;
}

/** Cover image: preview, upload (POST /admin/uploads/image) and remove. Holds only the asset id. */
export function ImageField({ assetId, onChange, label = "Upload cover image" }: Props) {
  const src = imageSrc(assetId);
  return (
    <div className="flex flex-col sm:flex-row gap-space-md items-start">
      <div className="relative w-40 aspect-video rounded-lg bg-surface-level-1 overflow-hidden flex items-center justify-center text-text-muted font-label-code text-label-code shrink-0">
        {src ? (
          <Image alt="Cover preview" className="object-cover" fill sizes="160px" src={src} unoptimized />
        ) : (
          "No cover"
        )}
      </div>
      <div className="space-y-space-xs">
        <AssetUploader kind="image" label={label} onUploaded={(asset) => onChange(asset.id)} />
        {assetId && (
          <Button onClick={() => onChange(null)} size="sm" variant="ghost">
            Remove cover
          </Button>
        )}
      </div>
    </div>
  );
}
