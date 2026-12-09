import type { Extensions, JSONContent } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import Youtube from "@tiptap/extension-youtube";

/**
 * The rich text schema for post bodies. The admin editor and the public
 * renderer use the same list, so whatever editors can make, the site shows.
 * Free Tiptap extensions only.
 */
export const richTextExtensions: Extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3, 4] },
    code: false,
    codeBlock: false,
    link: {
      openOnClick: false,
      autolink: true,
      defaultProtocol: "https",
      HTMLAttributes: { rel: "noopener noreferrer", target: null },
    },
  }),
  Image.configure({ HTMLAttributes: { loading: "lazy" } }),
  TableKit.configure({ table: { resizable: false } }),
  Youtube.configure({ nocookie: true, modestBranding: true, HTMLAttributes: { class: "aspect-video w-full h-auto" } }),
];

export const emptyDoc: JSONContent = { type: "doc", content: [{ type: "paragraph" }] };

export function parseDoc(body: string | undefined | null): JSONContent {
  if (!body) return emptyDoc;
  try {
    const doc = JSON.parse(body) as JSONContent;
    return doc && doc.type === "doc" ? doc : emptyDoc;
  } catch {
    return emptyDoc;
  }
}

/** Whether a document has any visible content. */
export function isEmptyDoc(doc: JSONContent): boolean {
  const walk = (node: JSONContent): boolean =>
    (node.type === "text" && !!node.text?.trim()) ||
    ["image", "youtube", "table"].includes(node.type ?? "") ||
    (node.content ?? []).some(walk);
  return !walk(doc);
}

/** Plain text of a document, for excerpts and search snippets. */
export function docText(doc: JSONContent, max = 400): string {
  const parts: string[] = [];
  const walk = (node: JSONContent) => {
    if (node.type === "text" && node.text) parts.push(node.text);
    for (const child of node.content ?? []) walk(child);
    if (["paragraph", "heading", "listItem"].includes(node.type ?? "")) parts.push(" ");
  };
  walk(doc);
  const text = parts.join("").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, "")}…` : text;
}
