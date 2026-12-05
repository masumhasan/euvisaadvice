import type { Metadata } from "next";
import { MediaLibrary } from "@/components/studio/upload/MediaLibrary";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "Media library" };

export default async function UploadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MediaLibrary backHref={ROUTES.studio.curriculum(id)} backLabel="Back to curriculum" />;
}
