import Link from "next/link";
import { JsonToCsvTool } from "@/components/json-to-csv-tool";
import { MarketingToolPage } from "@/components/marketing-tool-page";
import { buildMetadata } from "@/lib/seo";
import { jsonToCsvTool } from "@/lib/website-tools";

export const metadata = buildMetadata({
  title: "Free JSON to CSV Converter | Flatten Nested JSON",
  description: jsonToCsvTool.description,
  path: jsonToCsvTool.path,
  image: { asset: { url: "/assets/img/social/json-to-csv.png" }, alt: "JSON to CSV converter with nested fields" }
});

export default function JsonToCsvPage() {
  return <MarketingToolPage tool={jsonToCsvTool} intro="Paste JSON or choose a file, flatten nested fields into columns, and download a CSV. The conversion runs in your browser without an account.">
    <JsonToCsvTool />
    <noscript><p>Enable JavaScript to convert JSON in your browser.</p></noscript>
    <div className="marketing-guidance">
      <section>
        <h2>How to convert JSON to CSV</h2>
        <ol>
          <li>Paste a JSON object or an array of objects, or choose a JSON file.</li>
          <li>If an API wraps its records, enter a path such as <code>/data/items</code> to select the array. Load the example to see how this works.</li>
          <li>Choose whether to flatten nested objects, preview the columns and download the CSV.</li>
        </ol>
        <p>Convert up to 5,000 records and 150 columns from an input of up to one million characters. See the <a href="https://www.rfc-editor.org/rfc/rfc4180">CSV format specification</a> to understand how commas, quotation marks and line breaks are represented.</p>
      </section>
      <section>
        <h2>How nested fields appear in the CSV</h2>
        <p>A nested field like <code>details.stock</code> becomes a column. Literal dots in keys are escaped so they stay distinct from nested paths. Arrays stay together as JSON text in one cell. Missing and null values become blank cells.</p>
        <p>Formula-like text receives an apostrophe prefix for spreadsheet import. Keep long identifiers as JSON strings and import those columns as text to preserve digits and leading zeros.</p>
        <p>Preparing an API response for export? See the <Link href="/blog/sanity-groq-query-projections">Sanity GROQ projections guide</Link> or the <Link href="/blog/api-pagination-checkpoint-design">API pagination guide</Link>.</p>
      </section>
    </div>
  </MarketingToolPage>;
}
