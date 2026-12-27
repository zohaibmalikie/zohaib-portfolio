import Link from "next/link";
import { MarketingToolPage } from "@/components/marketing-tool-page";
import { SerpPreview } from "@/components/serp-preview";
import { buildMetadata } from "@/lib/seo";
import { serpPreview } from "@/lib/website-tools";

export const metadata = buildMetadata({
  title: "Free SERP Preview Tool | Title and Meta Description Simulator",
  description: serpPreview.description,
  path: serpPreview.path,
  image: { asset: { url: "/assets/img/social/serp-preview.png" }, alt: "SERP Preview Tool for desktop and mobile metadata review" }
});

export default function SerpPreviewPage() {
  return (
    <MarketingToolPage tool={serpPreview} intro="Preview how a page title and meta description could read in a Google search snippet. Switch between desktop and mobile layouts, then copy the HTML tags.">
      <SerpPreview />
      <noscript><p>Enable JavaScript to use the live editor and preview.</p></noscript>
      <div className="marketing-guidance">
        <section aria-labelledby="snippet-use">
          <h2 id="snippet-use">How to preview a Google search snippet</h2>
          <ol>
            <li>Enter the page URL if you want to see the domain and path with the snippet.</li>
            <li>Write a clear page title and a unique description. Place the main subject early so it remains easy to find when space is limited.</li>
            <li>Check both preview layouts for wrapping and truncation. Copy the tags to your HTML head or paste the text into your CMS title and description fields.</li>
          </ol>
        </section>
        <section aria-labelledby="snippet-practices">
          <h2 id="snippet-practices">What Google can show in search</h2>
          <p>Google can select a title from several sources, including the title element and on-page headings. It can also use visible page text for a snippet when that better answers the search. See Google’s guides to <a href="https://developers.google.com/search/docs/appearance/title-link">title links</a> and <a href="https://developers.google.com/search/docs/appearance/snippet">search snippets</a>.</p>
          <details><summary>What is the right length for a meta description?</summary><p>There is no fixed display limit. Google shortens snippets as needed for the device. Aim for a concise page summary and use the preview to see whether the most useful information appears first.</p></details>
          <details><summary>Can I use this for a new page that is still private?</summary><p>Yes. Enter draft copy directly. The tool renders your text in this tab and works without fetching the page.</p></details>
          <p>For a Next.js site, check the published title, canonical and metadata with the <Link href="/blog/nextjs-metadata-canonical-urls">Next.js metadata and canonical URL guide</Link>.</p>
        </section>
      </div>
    </MarketingToolPage>
  );
}
