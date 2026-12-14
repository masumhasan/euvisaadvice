import ReactMarkdown, { type Components } from "react-markdown";
import { mediaUrl } from "@/lib/api";

const COMPONENTS: Components = {
  h1: ({ children }) => <h2 className="font-headline-md text-headline-md text-text-primary mt-space-xl mb-space-sm">{children}</h2>,
  h2: ({ children }) => <h2 className="font-headline-sm text-headline-sm text-text-primary mt-space-xl mb-space-sm">{children}</h2>,
  h3: ({ children }) => <h3 className="font-title-card text-title-card text-text-primary mt-space-lg mb-space-xs">{children}</h3>,
  p: ({ children }) => <p className="font-body-default text-body-default text-on-surface-variant leading-relaxed mb-space-md">{children}</p>,
  ul: ({ children }) => <ul className="list-disc pl-6 mb-space-md space-y-1 text-on-surface-variant">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-6 mb-space-md space-y-1 text-on-surface-variant">{children}</ol>,
  li: ({ children }) => <li className="font-body-default text-body-default leading-relaxed">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-text-primary">{children}</strong>,
  a: ({ href, children }) => (
    <a className="text-primary underline hover:text-gold-hover" href={href} rel="noreferrer noopener" target="_blank">
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-[3px] border-primary-container bg-surface-level-2 px-space-md py-space-xs my-space-md rounded-r-lg">
      {children}
    </blockquote>
  ),
  code: ({ children }) => (
    <code className="font-label-code text-[0.875em] bg-surface-level-2 text-primary px-1.5 py-0.5 rounded">{children}</code>
  ),
  // Studio inserts uploaded images as a path on the API host (or an R2 URL), so relative sources must be resolved.
  // eslint-disable-next-line @next/next/no-img-element
  img: ({ src, alt }) => <img alt={alt ?? ""} className="max-w-full h-auto rounded-lg my-space-md" loading="lazy" src={mediaUrl(typeof src === "string" ? src : null) ?? undefined} />,
  pre: ({ children }) => <pre className="overflow-x-auto bg-surface-level-2 p-space-md rounded-lg mb-space-md">{children}</pre>,
};

/** Lesson text is Markdown authored in the studio. react-markdown never renders raw HTML. */
export function Markdown({ children }: { children: string }) {
  return <ReactMarkdown components={COMPONENTS}>{children}</ReactMarkdown>;
}
