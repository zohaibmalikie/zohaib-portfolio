import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { SitemapComparison } from "@/components/sitemap-comparison";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { sitemapComparison } from "@/lib/website-tools";
import "./sitemap-comparison.css";

const { path, name, description } = sitemapComparison;
const crumbs = [{ label: "Home", href: "/" }, { label: "Tools", href: "/tools" }, { label: name }];

export const metadata = buildMetadata({ title: "Free XML Sitemap Comparison Tool | Zohaib Ramzan", description, path });

export default function SitemapComparisonPage() {
  return (
    <main id="main-content" className="main sitemap-comparison-page">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "@id": absoluteUrl(path) + "#tool",
        name, description, url: absoluteUrl(path),
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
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
      <header className="page-hero"><div className="container">
        <Breadcrumbs items={crumbs} />
        <div className="page-heading"><h1>XML Sitemap Comparison</h1></div>
        <p className="lead">Find which page URLs were added or removed between two XML sitemaps. Export the changes before a redesign or after a release. Free, with files processed in your browser.</p>
      </div></header>
      <div className="container">
        <SitemapComparison />
        <noscript><p>JavaScript is required to compare files. Use the guide below to review sitemap changes manually.</p></noscript>
        <section className="sitemap-guide" aria-labelledby="review-sitemap-title">
          <h2 id="review-sitemap-title">How to review sitemap changes</h2>
          <ol>
            <li>Download the original and updated page sitemaps. Paste their XML or choose a file for each version. Use up to 10,000 page URLs per sitemap.</li>
            <li>Compare full URLs by default. For a domain move, select path matching to compare by path and query regardless of domain or protocol.</li>
            <li>Review removed URLs first. Confirm whether important pages stayed online, moved, or were intentionally retired. Download the CSV to assign checks.</li>
          </ol>
          <p>The comparison uses the page <code>&lt;loc&gt;</code> entries. For a sitemap index, open a child sitemap and compare the page files directly. Changes to <code>&lt;lastmod&gt;</code>, images and alternate-language links do not affect the result.</p>
          <p>A sitemap entry helps search engines discover a URL. Verify response codes, canonical tags and indexing separately. See <a href="https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap">Google’s sitemap documentation</a> and the <Link href="/blog/sitemap-missing-pages-debugging">guide to missing sitemap pages</Link>.</p>
          <p>If old URLs need a permanent replacement, use the <Link href="/tools/redirect-map-checker">Redirect Map Checker</Link> to review the proposed rules.</p>
        </section>
      </div>
    </main>
  );
}
