import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Props = {
  markdown: string;
  /** Optional extra wrapper classes */
  className?: string;
};

/**
 * Safe Markdown renderer:
 * - Does NOT render raw HTML (we do not enable rehype-raw)
 * - Downshifts any H1 inside content to H2 to preserve a single page H1
 */
export function MarkdownContent({ markdown, className }: Props) {
  const md = (markdown ?? "").trim();
  if (!md) return null;

  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children, ...props }) => (
            <h2 className="mt-8 scroll-m-20 text-2xl font-semibold tracking-tight" {...props}>
              {children}
            </h2>
          ),
          h2: ({ children, ...props }) => (
            <h2 className="mt-8 scroll-m-20 text-2xl font-semibold tracking-tight" {...props}>
              {children}
            </h2>
          ),
          h3: ({ children, ...props }) => (
            <h3 className="mt-6 scroll-m-20 text-xl font-semibold tracking-tight" {...props}>
              {children}
            </h3>
          ),
          p: ({ children, ...props }) => (
            <p className="leading-7 text-foreground [&:not(:first-child)]:mt-4" {...props}>
              {children}
            </p>
          ),
          a: ({ children, ...props }) => (
            <a
              className="underline underline-offset-4"
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            >
              {children}
            </a>
          ),
          ul: ({ children, ...props }) => (
            <ul className="my-4 ml-6 list-disc [&>li]:mt-2" {...props}>
              {children}
            </ul>
          ),
          ol: ({ children, ...props }) => (
            <ol className="my-4 ml-6 list-decimal [&>li]:mt-2" {...props}>
              {children}
            </ol>
          ),
          blockquote: ({ children, ...props }) => (
            <blockquote className="mt-6 border-l-2 pl-6 italic" {...props}>
              {children}
            </blockquote>
          ),
          code: ({ children, ...props }) => (
            <code className="rounded bg-muted px-1.5 py-0.5 text-sm" {...props}>
              {children}
            </code>
          ),
          pre: ({ children, ...props }) => (
            <pre className="my-6 overflow-x-auto rounded-lg bg-muted p-4 text-sm" {...props}>
              {children}
            </pre>
          ),
        }}
      >
        {md}
      </ReactMarkdown>
    </div>
  );
}
