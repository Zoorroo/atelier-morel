import { parseMarkdown, type Inline } from "@/lib/content/markdown";

function Inlines({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((part, index) => {
        const key = `${part.text}-${index}`;
        if (part.bold) return <strong key={key}>{part.text}</strong>;
        if (part.italic) return <em key={key}>{part.text}</em>;
        return <span key={key}>{part.text}</span>;
      })}
    </>
  );
}

export function Prose({ source }: { source: string }) {
  const blocks = parseMarkdown(source);
  return (
    <div className="max-w-2xl space-y-5 text-base leading-7 text-body">
      {blocks.map((block, index) => {
        if (block.type === "h2") {
          return (
            <h2 key={index} className="pt-4 font-serif text-3xl font-light text-ink">
              <Inlines parts={block.inlines} />
            </h2>
          );
        }
        if (block.type === "h3") {
          return (
            <h3 key={index} className="pt-2 font-serif text-2xl font-light text-ink">
              <Inlines parts={block.inlines} />
            </h3>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={index} className="list-disc space-y-2 pl-5">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <Inlines parts={item} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index}>
            <Inlines parts={block.inlines} />
          </p>
        );
      })}
    </div>
  );
}
