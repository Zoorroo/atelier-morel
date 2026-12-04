export type Inline = { text: string; bold?: boolean; italic?: boolean };

export type Block =
  | { type: "h2"; inlines: Inline[] }
  | { type: "h3"; inlines: Inline[] }
  | { type: "p"; inlines: Inline[] }
  | { type: "ul"; items: Inline[][] };

/** Small markdown subset used for journal MDX. Markup is never treated as HTML. */
export function parseMarkdown(source: string): Block[] {
  const lines = source.replaceAll("\r\n", "\n").split("\n");
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    blocks.push({ type: "p", inlines: parseInlines(paragraph.join(" ")) });
    paragraph = [];
  };

  const flushList = () => {
    if (list.length === 0) return;
    blocks.push({ type: "ul", items: list.map((item) => parseInlines(item)) });
    list = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }
    if (trimmed.startsWith("### ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h3", inlines: parseInlines(trimmed.slice(4)) });
      continue;
    }
    if (trimmed.startsWith("## ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h2", inlines: parseInlines(trimmed.slice(3)) });
      continue;
    }
    if (trimmed.startsWith("- ")) {
      flushParagraph();
      list.push(trimmed.slice(2));
      continue;
    }
    flushList();
    paragraph.push(trimmed);
  }

  flushParagraph();
  flushList();
  return blocks;
}

export function parseInlines(source: string): Inline[] {
  const inlines: Inline[] = [];
  const pattern = /(\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let cursor = 0;
  for (const match of source.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > cursor) inlines.push({ text: source.slice(cursor, index) });
    if (match[2]) inlines.push({ text: match[2], bold: true });
    else if (match[3]) inlines.push({ text: match[3], italic: true });
    cursor = index + match[0].length;
  }
  if (cursor < source.length) inlines.push({ text: source.slice(cursor) });
  return inlines.filter((part) => part.text.length > 0);
}
