import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export function StudyMarkdown({ content }: { content: string }) {
  return (
    <div className="text-[0.95rem] leading-relaxed text-card-foreground">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h2 className="mt-8 font-serif text-2xl font-bold text-pretty first:mt-0">
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h2 className="mt-8 border-b border-border pb-2 font-serif text-xl font-bold text-pretty first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-6 font-serif text-base font-bold text-pretty">{children}</h3>
          ),
          h4: ({ children }) => (
            <h4 className="mt-5 text-sm font-semibold tracking-wide uppercase text-muted-foreground">
              {children}
            </h4>
          ),
          p: ({ children }) => <p className="mt-3 leading-7 text-pretty">{children}</p>,
          ul: ({ children }) => (
            <ul className="mt-3 flex flex-col gap-2 pl-5 [&>li]:list-disc [&>li]:marker:text-accent">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mt-3 flex flex-col gap-2 pl-5 [&>li]:list-decimal [&>li]:marker:text-accent">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-7 text-pretty">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="mt-4 rounded-r-md border-l-2 border-accent bg-muted/60 px-4 py-3 font-serif italic">
              {children}
            </blockquote>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-foreground">{children}</strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          hr: () => <hr className="mt-6 border-border" />,
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-accent underline-offset-4 hover:text-accent"
            >
              {children}
            </a>
          ),
          code: ({ children }) => (
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">
              {children}
            </code>
          ),
          table: ({ children }) => (
            <div className="mt-4 overflow-x-auto rounded-md border border-border">
              <table className="w-full text-left text-sm">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-b border-border bg-muted/60 px-3 py-2 font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-border px-3 py-2 align-top">{children}</td>
          ),
        }}
      >
        {content}
      </Markdown>
    </div>
  )
}
