"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { compareSitemapUrls, parseSitemapXml, sitemapChangesCsv, sitemapInputLimit, type SitemapComparisonResult } from "@/lib/sitemap-comparison";

const previewSize = 25;
const examples = {
  before: ["https://example.com/services", "https://example.com/old-guide"],
  after: ["https://example.com/services", "https://example.com/new-guide"]
};

function exampleXml(urls: string[]) {
  return ['<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls.map((url) => `  <url><loc>${url}</loc></url>`), "</urlset>"].join("\n");
}

async function readUrls(data: FormData, side: "before" | "after") {
  const label = side === "before" ? "Original sitemap" : "Updated sitemap";
  const text = String(data.get(side) || "").trim();
  const file = data.get(`${side}-file`);
  try {
    if (!text && (!(file instanceof File) || !file.size)) throw new Error("Paste XML or choose a sitemap file.");
    if (!text && file instanceof File && file.size > sitemapInputLimit * 4) throw new Error("Choose a sitemap file smaller than 8 MB.");
    return parseSitemapXml(text || (file instanceof File ? await file.text() : ""));
  } catch (error) {
    throw new Error(`${label} — ${error instanceof Error ? error.message : "The file could not be read."}`);
  }
}

export function SitemapComparison() {
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [report, setReport] = useState<SitemapComparisonResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<"added" | "removed">("added");
  const [page, setPage] = useState(0);

  useEffect(() => {
    if (report) heading.current?.focus();
  }, [report]);

  function clearResults() {
    setReport(null);
    setError("");
  }

  async function compare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    clearResults();
    try {
      const [before, after] = await Promise.all([readUrls(data, "before"), readUrls(data, "after")]);
      const result = compareSitemapUrls(before, after, data.has("ignore-origin"));
      setView(result.added.length ? "added" : "removed");
      setPage(0);
      setReport(result);
    } catch (error) {
      setError(error instanceof Error ? error.message : "The sitemaps could not be compared.");
    } finally {
      setBusy(false);
    }
  }

  function useExample() {
    const fields = form.current?.elements;
    if (!fields) return;
    form.current?.reset();
    for (const side of ["before", "after"] as const) {
      const field = fields.namedItem(side);
      if (field instanceof HTMLTextAreaElement) field.value = exampleXml(examples[side]);
    }
    clearResults();
  }

  function download() {
    if (!report) return;
    const url = URL.createObjectURL(new Blob([sitemapChangesCsv(report)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "sitemap-changes.csv";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const changes = report?.[view] ?? [];
  return (
    <div className="sitemap-workspace">
      <form ref={form} onSubmit={compare} aria-labelledby="sitemap-input-title" className="sitemap-panel">
        <div className="sitemap-panel-heading">
          <h2 id="sitemap-input-title">Sitemaps to compare</h2>
          <button className="button button-secondary" disabled={busy} type="button" onClick={useExample}>Load example</button>
        </div>
        <fieldset disabled={busy}>
          <legend className="sr-only">Sitemap files and comparison options</legend>
          <div className="sitemap-inputs">
            {(["before", "after"] as const).map((side) => {
              const label = side === "before" ? "Original sitemap" : "Updated sitemap";
              return <div key={side}>
                <label htmlFor={`${side}-xml`}>{label} XML</label>
                <textarea id={`${side}-xml`} name={side} rows={8} maxLength={sitemapInputLimit} placeholder="Paste XML here" spellCheck={false} autoCapitalize="off" onChange={(event) => {
                  const file = event.currentTarget.form?.elements.namedItem(`${side}-file`);
                  if (file instanceof HTMLInputElement) file.value = "";
                  clearResults();
                }} />
                <label htmlFor={`${side}-file`}>{label} file</label>
                <input id={`${side}-file`} name={`${side}-file`} type="file" accept=".xml,text/xml,application/xml" onChange={(event) => {
                  const field = event.currentTarget.form?.elements.namedItem(side);
                  if (field instanceof HTMLTextAreaElement && event.currentTarget.files?.length) field.value = "";
                  clearResults();
                }} />
              </div>;
            })}
          </div>
          <label className="sitemap-match-option"><input type="checkbox" name="ignore-origin" onChange={clearResults} /> Match by path and query only</label>
          <p className="sitemap-hint">Use this when the domain or protocol changes and you want to compare page paths.</p>
          <button className="button button-primary" type="submit">{busy ? "Comparing…" : "Compare sitemaps"}</button>
        </fieldset>
        {error ? <p role="alert" className="sitemap-error">{error}</p> : null}
      </form>
      {report ? <section className="sitemap-panel" aria-labelledby="sitemap-results-title">
        <div className="sitemap-panel-heading">
          <h2 id="sitemap-results-title" ref={heading} tabIndex={-1}>Sitemap changes</h2>
          {report.added.length || report.removed.length ? <button className="button button-secondary" type="button" onClick={download}>Download changes CSV</button> : null}
        </div>
        <dl className="sitemap-totals">
          <div><dt>Added</dt><dd>{report.added.length.toLocaleString("en-US")}</dd></div>
          <div><dt>Removed</dt><dd>{report.removed.length.toLocaleString("en-US")}</dd></div>
          <div><dt>Matched</dt><dd>{report.matched.toLocaleString("en-US")}</dd></div>
        </dl>
        {report.oldDuplicates || report.newDuplicates ? <p className="sitemap-hint">Repeated entries counted once. Original repeats: {report.oldDuplicates}. Updated repeats: {report.newDuplicates}.</p> : null}
        {report.added.length || report.removed.length ? <>
          <div className="sitemap-filters" role="group" aria-label="Filter changed URLs">
            {(["added", "removed"] as const).map((type) => <button key={type} type="button" className="button button-secondary" aria-pressed={view === type} onClick={() => { setView(type); setPage(0); }}>{type === "added" ? "Added URLs" : "Removed URLs"}</button>)}
          </div>
          {changes.length ? <ul aria-label={view === "added" ? "Added URLs" : "Removed URLs"} className="sitemap-changes">{changes.slice(page * previewSize, (page + 1) * previewSize).map((url) => <li key={url}><code>{url}</code></li>)}</ul> : <p>No {view} URLs.</p>}
          {changes.length > previewSize ? <nav className="sitemap-filters" aria-label="URL result pages">
            <button className="button button-secondary" type="button" disabled={!page} onClick={() => setPage(page - 1)}>Previous</button>
            <span role="status">{page * previewSize + 1}–{Math.min((page + 1) * previewSize, changes.length)} of {changes.length}</span>
            <button className="button button-secondary" type="button" disabled={(page + 1) * previewSize >= changes.length} onClick={() => setPage(page + 1)}>Next</button>
          </nav> : null}
        </> : <p>No URLs were added or removed under the selected matching rule.</p>}
      </section> : null}
    </div>
  );
}
