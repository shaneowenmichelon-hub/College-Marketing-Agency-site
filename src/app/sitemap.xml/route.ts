import sitemap, { renderSitemapXml } from "@/lib/sitemap";

export const dynamic = "force-static";

/** Schema-ordered sitemap. Next's metadata sitemap writer puts images before lastmod. */
export function GET() {
  return new Response(renderSitemapXml(sitemap()), {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
