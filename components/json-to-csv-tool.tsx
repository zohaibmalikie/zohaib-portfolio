"use client";

import { useState, type FormEvent } from "react";
import { downloadToolOutput } from "@/components/download-tool-output";
import { jsonLimit, jsonToCsv } from "@/lib/json-to-csv";

const example = JSON.stringify({
  data: { items: [
    { name: "Desk lamp", details: { stock: 12 }, tags: ["lighting", "office"] },
    { name: "Wall lamp", details: { stock: 5 }, tags: ["lighting"], sku: "0007" }
  ] }
}, null, 2);

export function JsonToCsvTool() {
  const [input, setInput] = useState("");
  const [pointer, setPointer] = useState("");
  const [report, setReport] = useState<ReturnType<typeof jsonToCsv> | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function clearResult() {
    setReport(null);
    setError("");
  }

  async function convert(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const file = data.get("file");
    const dataFile = !input.trim() && file instanceof File && file.size ? file : null;
    clearResult();
    setBusy(true);
    try {
      if (dataFile && dataFile.size > jsonLimit * 4) throw new Error("Choose a JSON file smaller than 4 MB.");
      setReport(jsonToCsv(dataFile ? await dataFile.text() : input, pointer, data.has("flatten")));
    } catch (error) {
      setError(error instanceof Error ? error.message : "The converter could not read the input.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="marketing-workspace">
    <form className="marketing-panel utility-form" onSubmit={convert} aria-labelledby="json-input-heading">
      <div className="marketing-panel-heading">
        <h2 id="json-input-heading">JSON input</h2>
        <button className="button button-secondary" type="button" disabled={busy} onClick={(event) => {
          event.currentTarget.form?.reset();
          setInput(example);
          setPointer("/data/items");
          clearResult();
        }}>Load example</button>
      </div>
      <fieldset disabled={busy}>
        <legend className="sr-only">Conversion settings</legend>
        <label htmlFor="json-input">Paste JSON</label>
        <textarea id="json-input" rows={8} maxLength={jsonLimit} spellCheck={false} value={input} onChange={(event) => {
          const file = event.currentTarget.form?.elements.namedItem("file");
          if (file instanceof HTMLInputElement) file.value = "";
          setInput(event.target.value);
          clearResult();
        }} />
        <label htmlFor="json-file">Or choose a JSON file</label>
        <input id="json-file" type="file" name="file" accept=".json,application/json" onChange={(event) => {
          if (event.currentTarget.files?.length) setInput("");
          clearResult();
        }} />
        <label htmlFor="json-pointer">Records path <span>(optional)</span></label>
        <input id="json-pointer" placeholder="/data/items" value={pointer} maxLength={250} onChange={(event) => { setPointer(event.target.value); clearResult(); }} />
        <label className="utility-option"><input type="checkbox" name="flatten" defaultChecked onChange={clearResult} /> Flatten nested objects into columns</label>
        <button className="button button-primary" type="submit">{busy ? "Reading JSON…" : "Convert to CSV"}</button>
      </fieldset>
      {error ? <p role="alert" className="marketing-hint">{error}</p> : null}
    </form>
    <section className="marketing-panel marketing-output" aria-labelledby="csv-preview-heading">
      <h2 id="csv-preview-heading">CSV preview</h2>
      <p className="marketing-hint" role="status">{report ? `${report.rows} records · ${report.columns} columns` : "Convert your input to preview the first rows."}</p>
      {report ? <>
        <label htmlFor="csv-preview">Output sample</label>
        <textarea id="csv-preview" rows={9} readOnly value={report.preview} />
        <button className="button button-primary utility-download" type="button" onClick={() => downloadToolOutput("converted.csv", "\uFEFF" + report.csv, "text/csv;charset=utf-8")}>Download CSV</button>
      </> : null}
    </section>
  </div>;
}
