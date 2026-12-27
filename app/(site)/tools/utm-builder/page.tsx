import Link from "next/link";
import { MarketingToolPage } from "@/components/marketing-tool-page";
import { UtmBuilder } from "@/components/utm-builder";
import { buildMetadata } from "@/lib/seo";
import { utmBuilder } from "@/lib/website-tools";

export const metadata = buildMetadata({
  title: "Free UTM Builder for GA4 Campaign Links | Zohaib Ramzan",
  description: utmBuilder.description,
  path: utmBuilder.path,
  image: { asset: { url: "/assets/img/social/utm-builder.png" }, alt: "Free UTM Builder for campaign links" }
});

export default function UtmBuilderPage() {
  return (
    <MarketingToolPage tool={utmBuilder} intro="Build UTM-tagged links for email, ads, and social campaigns. Keep your existing landing page parameters, copy the tagged URL, and use it in GA4 or another analytics platform that reads UTMs.">
      <UtmBuilder />
      <noscript><p>Enable JavaScript to generate links. The instructions below explain how to choose campaign tags.</p></noscript>
      <div className="marketing-guidance">
        <section aria-labelledby="utm-use">
          <h2 id="utm-use">How to create a UTM link</h2>
          <ol>
            <li>Paste your full landing page URL. If it already contains UTM tags, you can load them into the fields to review or update them.</li>
            <li>Choose a source, such as <code>newsletter</code>, a medium, such as <code>email</code>, and a campaign name, such as <code>winter_launch</code>.</li>
            <li>Use <code>utm_content</code> to distinguish campaign links such as a header button and a footer link. Use <code>utm_term</code> for a keyword and <code>utm_id</code> to carry an existing campaign identifier.</li>
            <li>Copy the result, then check that the destination opens correctly and preserves the tags through any redirects.</li>
          </ol>
        </section>
        <section aria-labelledby="utm-practices">
          <h2 id="utm-practices">Keep campaign reporting consistent</h2>
          <p>Agree on campaign names and letter case before sharing links. Use the same campaign name across related placements and change the source, medium or content when you want to distinguish traffic.</p>
          <p>Tag links that bring visitors to your site. Keep navigation on your site clean and let your analytics record those internal clicks separately. Read <a href="https://support.google.com/analytics/answer/10917952?hl=en">Google’s campaign URL documentation</a> and the portfolio guide to <Link href="/blog/internal-linking-service-blog-strategy">internal linking for service businesses</Link>.</p>
          <details><summary>What happens to existing URL parameters?</summary><p>The builder preserves other query parameters and the fragment. It replaces the six UTM fields shown above. A blank optional field removes its previous value from the output.</p></details>
          <details><summary>Where can I see campaign traffic in GA4?</summary><p>When GA4 is set up on the destination, check your Traffic acquisition report and use session source, medium, or campaign dimensions to examine tagged visits.</p></details>
        </section>
      </div>
    </MarketingToolPage>
  );
}
