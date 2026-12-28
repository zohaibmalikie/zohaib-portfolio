export type ContentType = "Article" | "Landing page" | "Product page";
export type PublishingOptions = { content: ContentType; preview: boolean; urlChange: boolean };

const contentChecks: Record<ContentType, string> = {
  Article: "Check the title, author, publication date and image credit. Verify the article appears in the relevant listing.",
  "Landing page": "Review claims and calls to action. Verify the enquiry route or form and confirm navigation links.",
  "Product page": "Verify product specs, prices, availability and primary images against the source of record."
};

export function buildPublishingPlan({ content, preview, urlChange }: PublishingOptions) {
  return [
    { title: "Assign and prepare the draft", detail: "Record the draft owner, requested change, target page and the fields in scope. Save the current published revision for rollback." },
    { title: "Review the changes", detail: preview ? "Share an authorized preview. Review the exact revision on desktop and mobile, including links and metadata." : "Use a controlled staging draft or before-and-after comparison. Record which layout and behavior still need a public check." },
    { title: "Check the content type", detail: contentChecks[content] },
    { title: "Approve the exact revision", detail: "Record the approver, revision and decision. Send material edits made after approval back through review." },
    ...(urlChange ? [{ title: "Prepare the URL change", detail: "Map the old address to the intended replacement. Check the permanent redirect, new canonical URL, updated internal links and sitemap." }] : []),
    { title: "Publish and verify", detail: "Have the publisher release the approved revision. Verify the canonical page signed out, then check related listings, metadata and any expected cache refresh." },
    { title: "Record the outcome", detail: "Record the release time, evidence and owner for follow-up. Restore the prior revision if verification fails and the team decides to roll back." }
  ];
}

export function publishingPlanMarkdown(options: PublishingOptions) {
  return [
    "# CMS publishing checklist", "", "Content type: " + options.content, "",
    "Draft owner: __________", "Reviewer: __________", "Publisher: __________", "Approved revision: __________", "",
    ...buildPublishingPlan(options).map(({ title, detail }) => `- [ ] ${title}. ${detail}`),
    "", "Verification notes: __________", "Rollback owner: __________", ""
  ].join("\n");
}
