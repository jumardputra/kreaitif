import ReactMarkdown from "react-markdown";

/** Menampilkan Hasil Tahap (Markdown dari AI). HTML mentah tidak dirender. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="space-y-3 leading-relaxed">
      <ReactMarkdown
        components={{
          h1: ({ children }) => <h3 className="text-xl font-semibold">{children}</h3>,
          h2: ({ children }) => <h4 className="pt-2 text-lg font-semibold">{children}</h4>,
          h3: ({ children }) => <h5 className="pt-1 font-semibold">{children}</h5>,
          ul: ({ children }) => <ul className="list-disc space-y-1 pl-5">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal space-y-1 pl-5">{children}</ol>,
          a: ({ children }) => <span className="underline">{children}</span>,
          img: () => null,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
