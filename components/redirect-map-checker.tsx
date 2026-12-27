"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowDownToLine, FileUp } from "lucide-react";
import { auditRedirectMap, redirectFindingsCsv, redirectInputLimit, redirectIssueLabels, redirectMapExample, type RedirectReport } from "@/lib/redirect-map";

const pageSize = 20;
const formats = Object.entries(redirectIssueLabels);

export function RedirectMapChecker() {
  const [csv, setCsv] = useState("");
  const [origin, setOrigin] = useState("");
  const [inventory, setInventory] = useState("");
  const [report, setReport] = useState<RedirectReport | null>(null);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const request = useRef(0);
  const resultHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (report) resultHeading.current?.focus();
  }, [report]);

  function clearReport() {
    setReport(null);
    setError("");
    setFeedback("");
  }

  function replaceCsv(value: string) {
    request.current++;
    clearReport();
    setLoading(false);
    setCsv(value);
  }

  async function loadFile(file: File) {
    const id = ++request.current;
    clearReport();
    if (file.size > redirectInputLimit * 4) {
      setLoading(false);
      setError("Choose a CSV smaller than 1 MB.");
      return;
    }

    setLoading(true);
    try {
      const text = await file.text();
      if (id !== request.current) return;
      if (text.length > redirectInputLimit) throw new Error("The file exceeds 250,000 characters. Split the map and try again.");
      setCsv(text);
      setFeedback(`Loaded ${file.name}. Select Check redirect map to run the checks.`);
    } catch (err) {
      if (id === request.current) setError(err instanceof Error ? err.message : "The browser could not read the file.");
    } finally {
      if (id === request.current) setLoading(false);
    }
  }

  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearReport();
    setFilter("all");
    setPage(0);
    try {
      setReport(auditRedirectMap(csv, origin, inventory));
    } catch (err) {
      setError(err instanceof Error ? err.message : "The redirect map could not be checked.");
    }
  }

  function download() {
    if (!report) return;
    const url = URL.createObjectURL(new Blob([redirectFindingsCsv(report)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "redirect-map-findings.csv";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const filtered = report?.issues.filter((issue) => filter === "all" || issue.type === filter) ?? [];
  const findings = filtered.slice(page * pageSize, (page + 1) * pageSize);
  const counts = new Map<string, number>();
  for (const issue of report?.issues ?? []) counts.set(issue.type, (counts.get(issue.type) ?? 0) + 1);

  return (
    <div className="redirect-workspace" id="checker">
      <form className="redirect-input" onSubmit={check} aria-labelledby="map-input-heading">
        <div className="redirect-panel-heading">
          <h2 id="map-input-heading">Your redirect map</h2>
          <button className="redirect-text-button" type="button" onClick={() => {
            replaceCsv(redirectMapExample);
            setOrigin("");
            setInventory("/old-services\n/old-contact\n/old-policies");
            setFeedback("Example loaded. Select Check redirect map to see the findings.");
          }}>Load example</button>
        </div>
        <label htmlFor="redirect-csv">Paste CSV</label>
        <p className="redirect-hint" id="redirect-csv-hint">Use <code>source,destination,status</code>. Status is optional.</p>
        <textarea id="redirect-csv" name="map" rows={8} maxLength={redirectInputLimit} spellCheck={false} autoCapitalize="off" aria-describedby="redirect-csv-hint" value={csv} placeholder={"source,destination,status\n/old-page,/new-page,301"} onChange={(event) => replaceCsv(event.target.value)} />
        <label className="redirect-file-label" htmlFor="redirect-file">
          <span><FileUp size={17} aria-hidden="true" /> Or choose a CSV file</span>
          <input id="redirect-file" type="file" accept=".csv,text/csv" onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void loadFile(file);
            event.currentTarget.value = "";
          }} />
        </label>
        <details className="redirect-options">
          <summary>Site origin and old URL list <span>(optional)</span></summary>
          <label htmlFor="redirect-origin">Site origin for paths</label>
          <p className="redirect-hint" id="redirect-origin-hint">Use this when mixing full URLs with paths such as <code>/about</code>.</p>
          <input type="text" inputMode="url" id="redirect-origin" aria-describedby="redirect-origin-hint" placeholder="https://example.com" autoComplete="off" maxLength={300} value={origin} onChange={(event) => {
            clearReport();
            setOrigin(event.target.value);
          }} />
          <label htmlFor="redirect-inventory">Old URLs to check for a mapping</label>
          <p className="redirect-hint" id="redirect-inventory-hint">Enter up to 2,000 URLs or paths, one per line.</p>
          <textarea id="redirect-inventory" rows={4} maxLength={redirectInputLimit} spellCheck={false} autoCapitalize="off" aria-describedby="redirect-inventory-hint" value={inventory} onChange={(event) => {
            clearReport();
            setInventory(event.target.value);
          }} />
        </details>
        <div className="redirect-submit">
          <button type="submit" className="button button-primary" disabled={loading}>{loading ? "Reading CSV…" : "Check redirect map"}</button>
          <p className="redirect-hint">Private by design. Files stay in this tab.</p>
        </div>
        <p role="status" className="redirect-feedback">{feedback}</p>
        {error ? <p role="alert" className="redirect-error">{error}</p> : null}
      </form>
      <section className="redirect-results" aria-labelledby="redirect-results-heading">
        <div className="redirect-panel-heading">
          <h2 id="redirect-results-heading" ref={resultHeading} tabIndex={-1}>Results</h2>
          {report?.issues.length ? <button type="button" className="redirect-text-button" onClick={download}><ArrowDownToLine size={17} aria-hidden="true" /> Download CSV</button> : null}
        </div>
        {report ? <>
          <div className="redirect-totals">
            <div><strong>{report.rowCount.toLocaleString("en-US")}</strong><span>CSV rows</span></div>
            <div><strong>{report.issues.length.toLocaleString("en-US")}</strong><span>Findings</span></div>
            {report.inventoryCount > 0 ? <div><strong>{report.inventoryCount.toLocaleString("en-US")}</strong><span>Old URLs</span></div> : null}
          </div>
          {report.issues.length ? <>
            <label className="redirect-filter" htmlFor="redirect-issue-filter">Finding type
              <select id="redirect-issue-filter" value={filter} onChange={(event) => { setFilter(event.target.value); setPage(0); }}>
                <option value="all">All findings</option>
                {formats.filter(([type]) => counts.has(type)).map(([type, label]) => <option key={type} value={type}>{label} ({counts.get(type)})</option>)}
              </select>
            </label>
            <ul className="redirect-findings">{findings.map(({ type, location, source, detail }) => (
              <li key={`${type}-${location}`}>
                <div><strong>{redirectIssueLabels[type]}</strong><span>{location}</span></div>
                {source ? <code>{source}</code> : null}
                <p>{detail}</p>
              </li>
            ))}</ul>
            {filtered.length > pageSize ? <nav className="redirect-pagination" aria-label="Finding pages">
              <button type="button" className="redirect-text-button" disabled={!page} onClick={() => setPage(page - 1)}>Previous</button>
              <span role="status">{page * pageSize + 1}–{Math.min((page + 1) * pageSize, filtered.length)} of {filtered.length}</span>
              <button type="button" className="redirect-text-button" disabled={(page + 1) * pageSize >= filtered.length} onClick={() => setPage(page + 1)}>Next</button>
            </nav> : null}
          </> : <p className="redirect-empty">No issues found in the supplied map. Verify the deployed HTTP responses and destination pages before launch.</p>}
        </> : <p className="redirect-empty">Check a map to see its redirect chains, loops, conflicting rules, and old URLs without a mapping.</p>}
      </section>
    </div>
  );
}
