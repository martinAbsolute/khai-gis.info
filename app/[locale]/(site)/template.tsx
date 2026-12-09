/**
 * One root element per page. On navigation Next.js scrolls the new page into view
 * through its top-level nodes; pages that return several siblings (a header and a
 * body, say) could be scrolled to the second one, skipping the top of the page.
 */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}
