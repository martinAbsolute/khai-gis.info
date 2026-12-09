import { renderToReactElement } from "@tiptap/static-renderer/pm/react";
import { parseDoc, richTextExtensions } from "@/lib/rich-text";
import { cn } from "@/lib/utils";

/** A post body (Tiptap JSON from /admin) rendered on the server, no editor shipped. */
export function RichText({ body, className }: { body: string; className?: string }) {
  return (
    <div className={cn("rich-text prose-copy", className)}>
      {renderToReactElement({ content: parseDoc(body), extensions: richTextExtensions })}
    </div>
  );
}
