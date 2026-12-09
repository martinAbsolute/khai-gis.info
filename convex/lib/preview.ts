/**
 * A text preview of a post body for the news list, as the old blog showed it:
 * the first paragraphs of the post, as plain text, up to about `max` characters.
 * Bodies are Tiptap JSON; images, videos and tables are skipped.
 */
type Node = { type?: string; text?: string; content?: Node[] };

const blocks = new Set(["paragraph", "heading", "listItem", "blockquote"]);

export function bodyPreview(body: string, max = 650): { paragraphs: string[]; truncated: boolean } {
  let doc: Node;
  try {
    doc = JSON.parse(body) as Node;
  } catch {
    return { paragraphs: [], truncated: false };
  }

  // Plain text per block; list items and nested blocks each become their own line.
  const paragraphs: string[] = [];
  const textOf = (node: Node): string =>
    node.type === "text" ? (node.text ?? "") : (node.content ?? []).map(textOf).join("");
  const walk = (node: Node) => {
    const leaf = node.type && blocks.has(node.type) && !(node.content ?? []).some((c) => c.type && blocks.has(c.type));
    if (leaf) {
      const text = textOf(node).replace(/\s+/g, " ").trim();
      if (text) paragraphs.push(text);
      return;
    }
    for (const child of node.content ?? []) walk(child);
  };
  walk(doc);

  const out: string[] = [];
  let used = 0;
  for (const paragraph of paragraphs) {
    const room = max - used;
    if (paragraph.length <= room) {
      out.push(paragraph);
      used += paragraph.length;
      continue;
    }
    // Cut the paragraph that overflows at a word, unless only a scrap of it would fit.
    if (room > 120) out.push(`${paragraph.slice(0, room).replace(/\s+\S*$/, "")}…`);
    else if (out.length > 0) out[out.length - 1] = out[out.length - 1].replace(/[.!?…:,;]?$/, "…");
    return { paragraphs: out, truncated: true };
  }
  return { paragraphs: out, truncated: false };
}
