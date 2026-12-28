"use client";

import { useState } from "react";
import { MarketingToolCopy } from "@/components/marketing-tool-copy";
import { downloadToolOutput } from "@/components/download-tool-output";
import { buildPublishingPlan, publishingPlanMarkdown, type PublishingOptions } from "@/lib/cms-publishing-plan";

export function CmsPublishingChecklistTool() {
  const [options, setOptions] = useState<PublishingOptions>({ content: "Article", preview: true, urlChange: false });
  const checklist = buildPublishingPlan(options);
  const markdown = publishingPlanMarkdown(options);
  return <div className="marketing-workspace">
    <section className="marketing-panel utility-form" aria-labelledby="publishing-input-heading">
      <h2 id="publishing-input-heading">Your publishing process</h2>
      <label htmlFor="publishing-content">Content type</label>
      <select id="publishing-content" value={options.content} onChange={(event) => setOptions({ ...options, content: event.target.value as PublishingOptions["content"] })}>
        <option>Article</option><option>Landing page</option><option>Product page</option>
      </select>
      <label className="utility-option"><input type="checkbox" checked={options.preview} onChange={(event) => setOptions({ ...options, preview: event.target.checked })} /> Reviewers have an authorized preview</label>
      <label className="utility-option"><input type="checkbox" checked={options.urlChange} onChange={(event) => setOptions({ ...options, urlChange: event.target.checked })} /> The public URL will change</label>
      <p className="marketing-hint">Customize the steps for your team. The checklist updates as you select options.</p>
    </section>
    <section className="marketing-panel marketing-output" aria-labelledby="publishing-output-heading">
      <h2 id="publishing-output-heading">Publishing checklist</h2>
      <ol className="utility-checklist">{checklist.map(({ title, detail }) => <li key={title}><strong>{title}</strong><p>{detail}</p></li>)}</ol>
      <button className="button button-secondary" type="button" onClick={() => downloadToolOutput("cms-publishing-checklist.md", markdown, "text/markdown;charset=utf-8")}>Download Markdown</button>
      <details className="utility-download"><summary>View or copy Markdown</summary><MarketingToolCopy id="publishing-markdown" label="Checklist Markdown" action="Copy checklist" value={markdown} rows={7} /></details>
    </section>
  </div>;
}
