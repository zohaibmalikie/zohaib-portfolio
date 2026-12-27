import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { RedirectMapChecker } from "@/components/redirect-map-checker";
import { redirectChecker } from "@/lib/redirect-map-tool";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import "./redirect-map.css";

const { path, name, description } = redirectChecker;
const crumbs = [{ label: "Home", href: "/" }, { label: "Tools", href: "/tools" }, { label: name }];

export const metadata = buildMetadata({
  title: "Free Redirect Map Checker for CSV Files | Zohaib Ramzan",
  description,
  path,
  image: { asset: { url: "/assets/img/social/redirect-map-checker.png" }, alt: "Redirect Map Checker for website migrations" }
});

export default function RedirectMapCheckerPage() {
  return (
    <main id="main-content" className="main redirect-tool-page">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "@id": `${absoluteUrl(path)}#tool`,
        name,
        url: absoluteUrl(path),
        description,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript to check a file",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: 0, priceCurrency: "USD" }
      }} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map(({ label, href }, index) => ({
          "@type": "ListItem", position: index + 1, name: label, item: absoluteUrl(href ?? path)
        }))
      }} />
      <header className="page-hero">
        <div className="container">
          <Breadcrumbs items={crumbs} />
          <div className="page-heading"><h1>Redirect Map Checker</h1></div>
          <p className="lead">Check your CSV before a website migration. Find redirect chains, loops, conflicting rules and missing mappings. Free, with no signup.</p>
        </div>
      </header>
      <section aria-label="Check a redirect CSV" className="section redirect-tool-section">
        <div className="container">
          <RedirectMapChecker />
          <noscript><p>The checker requires JavaScript. You can still follow the CSV instructions below and use the migration checklist.</p></noscript>
        </div>
      </section>
      <div className="container redirect-guidance">
        <section aria-labelledby="redirect-how">
          <h2 id="redirect-how">How to check your redirect map</h2>
          <ol>
            <li>Export a comma-separated CSV with columns for the old URL and new URL. Use headers <code>source,destination,status</code>, or omit the header and keep the columns in that order. Status is optional.</li>
            <li>Paste the CSV or choose a file with up to 2,000 rules. Use exact paths such as <code>/old-page</code> or full HTTP(S) URLs. Supply a site origin to mix the two formats. For a domain migration, use full URLs for both domains.</li>
            <li>Optional: paste an old URL inventory, one address per line, to find addresses with no valid rule. Some may keep their original URL or be intentionally removed.</li>
            <li>Check the map, filter the findings, and download a CSV to review with the person applying the redirects. The download contains findings for the whole map.</li>
          </ol>
        </section>
        <section aria-labelledby="redirect-interpret">
          <h2 id="redirect-interpret">What to do with the findings</h2>
          <dl>
            <div><dt>Redirect chain</dt><dd>If <code>/old</code> points to <code>/middle</code> and <code>/middle</code> points to <code>/new</code>, review whether both can go directly to <code>/new</code>.</dd></div>
            <div><dt>Loop or self-redirect</dt><dd>A URL eventually takes visitors back to itself. Choose a final destination that serves the intended content.</dd></div>
            <div><dt>Duplicate or conflicting rule</dt><dd>Keep one rule per old URL. When destinations or statuses disagree, resolve the conflict before interpreting any chain through that URL.</dd></div>
            <div><dt>Temporary status</dt><dd>Review 302, 303 and 307 entries. For a permanent move, Google identifies 301 and 308 as permanent redirects.</dd></div>
          </dl>
          <p>Use Google’s <a href="https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes">site-move guidance</a> and our <Link href="/blog/website-migration-seo-checklist">website migration SEO checklist</Link> to plan the launch and verify the actual responses.</p>
        </section>
        <section aria-labelledby="redirect-questions">
          <h2 id="redirect-questions">Redirect checker questions</h2>
          <details><summary>Does this test live redirect status codes?</summary><p>The checker reads the rules you supply and follows exact matches in that file. It makes no requests to those URLs. After deploying, verify the observed status, final URL and page content separately.</p></details>
          <details><summary>Are trailing slashes and query strings treated as different URLs?</summary><p>Yes. The checker preserves path letter case, trailing slashes and query strings. URL fragments and wildcard rules are outside the check. Review server-specific matching behavior against your configuration.</p></details>
          <details><summary>Can several old URLs point to the same destination?</summary><p>Yes. Each source can have its own rule to a shared destination if that page genuinely covers the original topics or serves the same task.</p></details>
          <details><summary>Where is my redirect map stored?</summary><p>The checker processes it in this tab and keeps the current inputs in memory. You can download the findings if you want to keep them.</p></details>
        </section>
        <aside className="redirect-next" aria-labelledby="redirect-help">
          <h2 id="redirect-help">Planning a website move?</h2>
          <p>Get help reviewing your URL inventory, launch checks and post-migration search visibility.</p>
          <Link className="button button-secondary" href="/services/technical-seo-performance">Explore technical SEO services</Link>
        </aside>
      </div>
    </main>
  );
}
