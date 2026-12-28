import Link from "next/link";
import { CmsPublishingChecklistTool } from "@/components/cms-publishing-checklist-tool";
import { MarketingToolPage } from "@/components/marketing-tool-page";
import { buildMetadata } from "@/lib/seo";
import { cmsPublishingChecklist } from "@/lib/website-tools";

export const metadata = buildMetadata({
  title: "Free CMS Publishing Workflow Checklist Builder",
  description: cmsPublishingChecklist.description,
  path: cmsPublishingChecklist.path,
  image: { asset: { url: "/assets/img/social/cms-publishing-checklist.png" }, alt: "CMS checklist for review, approval and publishing" }
});

export default function CmsPublishingChecklistPage() {
  return <MarketingToolPage tool={cmsPublishingChecklist} intro="Build a draft-to-publish checklist for an article, landing page, or product page. Include approval, preview, and URL checks, then download it for your team.">
    <CmsPublishingChecklistTool />
    <div className="marketing-guidance">
      <section>
        <h2>How to use the publishing checklist</h2>
        <ol>
          <li>Choose the content type and whether reviewers have access to a preview.</li>
          <li>Include URL checks if the change affects an existing slug.</li>
          <li>Copy or download the checklist. Fill in the draft owner, reviewer, publisher and approved revision in your existing ticket or team document.</li>
        </ol>
      </section>
      <section>
        <h2>What belongs in a CMS approval workflow?</h2>
        <p>Assign a draft owner, give reviewers a way to see the proposed revision, and record who approved it. After publishing, verify the canonical public page and any related cards or listings.</p>
        <p>The generator provides a checklist for your own CMS. For implementation and rollback details, read the <Link href="/blog/cms-publishing-workflow-checklist">CMS publishing workflow guide for Sanity and Next.js</Link>. If your release changes URLs, review the proposed rules with the <Link href="/tools/redirect-map-checker">Redirect Map Checker</Link>.</p>
      </section>
    </div>
  </MarketingToolPage>;
}
