import ReactMarkdown from "react-markdown";
import { mediaUrl } from "@/lib/api";

/** Markdown only, never raw HTML (react-markdown does not render it). */
export function MarkdownPreview({ source }: { source: string }) {
  return (
    <div className="font-body-default text-body-default text-text-secondary [&_p]:mb-3 [&_h1]:text-xl [&_h2]:text-lg [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_h1]:text-text-primary [&_h2]:text-text-primary [&_h3]:text-text-primary [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-3 [&_code]:font-mono [&_code]:text-primary">
      {source.trim() ? <ReactMarkdown components={{ img: ({ src, alt }) => <img alt={alt ?? ""} className="max-w-full h-auto rounded-lg" src={mediaUrl(typeof src === "string" ? src : null) ?? undefined} /> }}>{source}</ReactMarkdown> : <p className="text-text-muted">Nothing to preview yet.</p>}
    </div>
  );
}
