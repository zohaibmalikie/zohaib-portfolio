import Link from "next/link";
import { AutomationCalculator } from "@/components/automation-calculator";
import { ServiceFinder } from "@/components/service-finder";
import { JsonLd } from "@/components/json-ld";
import { redirectChecker } from "@/lib/redirect-map-tool";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { getSiteSettings } from "@/sanity/lib/fetchers";

export const revalidate = 3600;

export async function generateMetadata() {
  const settings = await getSiteSettings({ stega: false });
  return buildMetadata({ title: "Free Website and Automation Tools | Zohaib Ramzan", description: "Check a website migration redirect map, estimate automation savings, or find a practical starting point for a website or workflow project.", path: "/tools", settings });
}

export default function ToolsPage() {
  return <main id="main-content" className="main"><JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") }, { "@type": "ListItem", position: 2, name: "Planning tools", item: absoluteUrl("/tools") }] }} /><section className="page-hero"><div className="container"><p className="eyebrow">Free planning tools</p><div className="page-heading"><h1>Make your next investment a thoughtful one.</h1></div><p className="lead">Check a migration redirect map, estimate automation savings, or find a starting point for your project. Use the tools directly in your browser without signing up.</p></div></section><section className="section tools-page" style={{ paddingTop: 24 }} aria-label="Project planning tools"><div className="container"><Link href={redirectChecker.path} className="calculator-teaser"><div><h2>{redirectChecker.name}</h2><p>Find chains, loops, conflicting rules and unmapped URLs in your migration CSV.</p></div><span className="teaser-action">Check a redirect map <span aria-hidden="true">↗</span></span></Link><ServiceFinder /><AutomationCalculator /><section className="planning-downloads" aria-labelledby="downloads-heading"><p className="eyebrow">Take the next step</p><h2 id="downloads-heading">Bring a clearer brief to your project.</h2><p>Use these practical starting points to review an existing workflow or agree what a successful implementation should do.</p><div className="planning-download-links"><a href="/resources/automation-audit-checklist.md" download><strong>Automation audit checklist</strong><span>Review failure handling, duplicate actions, alerts, access, and running costs. Download Markdown →</span></a><a href="/resources/workflow-acceptance-template.json" download><strong>Workflow acceptance template</strong><span>Define inputs, expected outputs, failure cases, and acceptance criteria. Download JSON →</span></a></div></section></div></section></main>;
}
