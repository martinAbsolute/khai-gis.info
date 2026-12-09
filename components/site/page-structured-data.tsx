import type { Locale } from "@/i18n/routing";
import type { SeoPage } from "@/lib/seo";
import { pageGraph } from "@/lib/structured-data";
import { JsonLd } from "@/components/site/json-ld";

/** Schema.org @graph for a public page (organization, website, page, breadcrumbs and extras). */
export async function PageStructuredData({ locale, page }: { locale: Locale; page: SeoPage }) {
  return <JsonLd data={await pageGraph(locale, page)} />;
}
