"use client";

import { useState } from "react";
import { MarketingToolCopy } from "@/components/marketing-tool-copy";
import { buildSnippetTags, readWebAddress } from "@/lib/marketing-tools";

export function SerpPreview() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const address = readWebAddress(pageUrl);
  const invalid = Boolean(pageUrl.trim() && !address);
  const tags = buildSnippetTags(title, description);

  return (
    <div className="marketing-workspace">
      <section className="marketing-panel" aria-labelledby="snippet-editor-title">
        <div className="marketing-panel-heading">
          <h2 id="snippet-editor-title">Edit your metadata</h2>
          <button type="button" className="button button-secondary" onClick={() => {
            setPageUrl("https://example.com/guides/website-migration");
            setTitle("Website Migration Checklist for a Redesign");
            setDescription("Plan URL redirects, preserve important pages and verify your sitemap before and after a website redesign.");
          }}>Load example</button>
        </div>
        <label htmlFor="snippet-url">Page URL <span>(optional)</span></label>
        <input id="snippet-url" type="text" inputMode="url" spellCheck={false} placeholder="https://example.com/page" value={pageUrl} maxLength={2000} aria-invalid={invalid} aria-describedby={invalid ? "snippet-url-error" : undefined} onChange={(event) => setPageUrl(event.target.value)} />
        {invalid ? <p className="marketing-hint" id="snippet-url-error" role="alert">Use a full HTTP or HTTPS URL.</p> : null}
        <label htmlFor="snippet-title">Page title</label>
        <input id="snippet-title" value={title} type="text" maxLength={500} aria-describedby="snippet-title-count" onChange={(event) => setTitle(event.target.value)} />
        <p id="snippet-title-count" className="marketing-hint">{Array.from(title).length} characters</p>
        <label htmlFor="snippet-description">Meta description</label>
        <textarea id="snippet-description" rows={4} maxLength={1000} value={description} aria-describedby="snippet-description-count" onChange={(event) => setDescription(event.target.value)} />
        <p id="snippet-description-count" className="marketing-hint">{Array.from(description).length} characters</p>
      </section>
      <section className="marketing-panel marketing-output" aria-labelledby="snippet-preview-title">
        <div className="marketing-panel-heading">
          <h2 id="snippet-preview-title">Search snippet preview</h2>
          <div className="snippet-device-switch" role="group" aria-label="Preview device">
            <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>Desktop</button>
            <button type="button" aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}>Mobile</button>
          </div>
        </div>
        <div className="snippet-preview" data-device={device}>
          <p className="snippet-url">{address ? address.hostname + (address.pathname === "/" ? "" : address.pathname) : "example.com/page"}</p>
          <p className="snippet-title">{title.trim() || "Your page title"}</p>
          <p className="snippet-description">{description.trim() || "Your meta description appears here as you write."}</p>
        </div>
        <p className="marketing-hint">This mockup demonstrates wrapping and truncation. Google may use different wording or display space for each search and device.</p>
        <MarketingToolCopy id="snippet-tags" label="HTML title and meta description tags" action="Copy HTML tags" value={tags} rows={4} />
      </section>
    </div>
  );
}
