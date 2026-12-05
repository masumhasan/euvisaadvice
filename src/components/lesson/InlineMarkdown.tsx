import ReactMarkdown from "react-markdown";

/** One line of Markdown (bold, italic, code, links) rendered inside the parent element, with no paragraph around it. */
export function InlineMarkdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      allowedElements={["p", "strong", "em", "code", "a"]}
      components={{
        p: ({ children: c }) => <>{c}</>,
        strong: ({ children: c }) => <strong className="font-semibold text-text-primary">{c}</strong>,
        em: ({ children: c }) => <em className="italic">{c}</em>,
        code: ({ children: c }) => <code className="font-label-code text-[0.85em] px-1 py-0.5 rounded bg-surface-level-2 text-primary">{c}</code>,
        a: ({ href, children: c }) => (
          <a className="text-primary underline hover:text-gold-hover" href={href} rel="noreferrer noopener" target="_blank">
            {c}
          </a>
        ),
      }}
      unwrapDisallowed
    >
      {children}
    </ReactMarkdown>
  );
}
