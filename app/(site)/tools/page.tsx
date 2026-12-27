import Link from "next/link";
import { AutomationCalculator } from "@/components/automation-calculator";
import { ServiceFinder } from "@/components/service-finder";
import { JsonLd } from "@/components/json-ld";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { websiteTools } from "@/lib/website-tools";
import { getSiteSettings } from "@/sanity/lib/fetchers";

export const revalidate = 3600;

export async function generateMetadata() {
  const settings = await getSiteSettings({ stega: false });
  return buildMetadata({
    title: "Free Website and Automation Tools | Zohaib Ramzan",
    description: "Build UTM links, preview Google search snippets, compare XML sitemaps, check redirects, and estimate automation savings with free browser tools.",
    path: "/tools",
    settings
  });
}

export default function ToolsPage() {
  return (
    <main id="main-content" className="main">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Tools", item: absoluteUrl("/tools") }
        ]
      }} />
      <section className="page-hero"><div className="container">
        <div className="page-heading"><h1>Free website and automation tools</h1></div>
        <p className="lead">Prepare campaign links, preview search snippets, and review website releases. Use the tools in your browser without signing up.</p>
      </div></section>
      <section className="section tools-page" style={{ paddingTop: 24 }} aria-label="Project planning tools">
        <div className="container">
          <section className="website-tool-directory" aria-labelledby="website-tools-heading">
            <h2 id="website-tools-heading">Website and marketing tools</h2>
            <div className="planning-download-links">
              {websiteTools.map((tool) => <Link key={tool.path} href={tool.path}>
                <strong>{tool.name} <span aria-hidden="true">↗</span></strong>
                <span>{tool.description}</span>
              </Link>)}
            </div>
          </section>
          <ServiceFinder />
          <AutomationCalculator />
          <section className="planning-downloads" aria-labelledby="downloads-heading">
            <h2 id="downloads-heading">Downloadable templates</h2>
            <p>Review an existing workflow or agree what a successful implementation should do.</p>
            <div className="planning-download-links">
              <a href="/resources/automation-audit-checklist.md" download><strong>Automation audit checklist</strong><span>Review failure handling, duplicate actions, alerts, access, and running costs. Download Markdown →</span></a>
              <a href="/resources/workflow-acceptance-template.json" download><strong>Workflow acceptance template</strong><span>Define inputs, expected outputs, failure cases, and acceptance criteria. Download JSON →</span></a>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
