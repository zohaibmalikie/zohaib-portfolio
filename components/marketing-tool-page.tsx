import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { absoluteUrl } from "@/lib/seo";
import "./marketing-tools.css";

type Tool = { name: string; path: string; description: string };

export function MarketingToolPage({ tool, intro, children }: { tool: Tool; intro: string; children: ReactNode }) {
  const url = absoluteUrl(tool.path);
  const breadcrumbs = [{ label: "Home", href: "/" }, { label: "Tools", href: "/tools" }, { label: tool.name }];

  return (
    <main id="main-content" className="main marketing-tool-page">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "@id": url + "#tool",
        name: tool.name,
        url,
        description: tool.description,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: 0, priceCurrency: "USD" }
      }} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map(({ label, href }, index) => ({
          "@type": "ListItem", position: index + 1, name: label, item: href ? absoluteUrl(href) : url
        }))
      }} />
      <header className="page-hero"><div className="container">
        <Breadcrumbs items={breadcrumbs} />
        <div className="page-heading"><h1>{tool.name}</h1></div>
        <p className="lead">{intro}</p>
      </div></header>
      <div className="container marketing-tool-body">{children}</div>
    </main>
  );
}
