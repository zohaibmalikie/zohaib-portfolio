export const redirectMapLimit = 2000;
export const redirectInputLimit = 250_000;

export const redirectMapExample = `source,destination,status
/old-services,/services-preview,301
/services-preview,/services,301
/old-contact,/contact,301
/team,/about,302
/legacy-a,/legacy-b,301
/legacy-b,/legacy-a,301
/catalogue,/collections,301
/catalogue,/products,301
/archive,/archive,301`;

export const redirectIssueLabels = {
  invalid: "Invalid entry",
  duplicate: "Duplicate rule",
  conflict: "Conflicting rule",
  temporary: "Temporary redirect",
  self: "Self-redirect",
  loop: "Redirect loop",
  chain: "Redirect chain",
  missing: "Unmapped URL"
} as const;

type IssueType = keyof typeof redirectIssueLabels;
type Issue = { type: IssueType; location: string; source: string; detail: string };
type Rule = { line: number; source: string; destination: string; status: string };
type Trace = { kind: "loop" | "conflict" } | { kind: "end"; target: string; hops: number };

function parseCsv(input: string) {
  const rows: { line: number; fields: string[] }[] = [];
  const pattern = /"((?:[^"]|"")*)"|([^",\r\n]*)/y;
  let position = 0;
  let line = 1;
  let rowLine = 1;
  let fields: string[] = [];

  while (position < input.length) {
    pattern.lastIndex = position;
    const match = pattern.exec(input)!;
    fields.push((match[1]?.replaceAll('""', '"') ?? match[2]).trim());
    line += match[0].match(/\r\n|\n|\r/g)?.length ?? 0;
    position = pattern.lastIndex;

    const separator = input[position];
    if (separator === ",") {
      position++;
      if (position === input.length) fields.push("");
      else continue;
    } else if (separator && separator !== "\r" && separator !== "\n") {
      throw new Error(`CSV line ${line} has invalid quoting. Wrap cells containing commas in double quotes.`);
    }

    if (fields.some(Boolean) || fields.length > 1) rows.push({ line: rowLine, fields });
    if (rows.length > redirectMapLimit + 1) throw new Error(`Use up to ${redirectMapLimit.toLocaleString("en-US")} redirect rows per check.`);
    fields = [];
    if (separator === "\r" || separator === "\n") {
      position += input.slice(position, position + 2) === "\r\n" ? 2 : 1;
      rowLine = ++line;
    }
  }
  return rows;
}

const rootPath = /^\/(?!\/)/;
const webUrl = /^https?:\/\/[^/?#]+/i;
const invalidCharacters = /[\s\\#]|%(?![\da-f]{2})/i;

function normalizeAddress(value: string, origin?: string) {
  const isPath = rootPath.test(value);
  if ((!isPath && !webUrl.test(value)) || invalidCharacters.test(value)) return null;
  try {
    const address = new URL(value, origin || "https://relative.invalid");
    if (address.username || address.password || address.hostname.includes("*") || address.pathname.includes("*")) return null;
    return isPath && !origin ? address.pathname + address.search : address.origin + address.pathname + address.search;
  } catch {
    return null;
  }
}

function readOrigin(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const address = normalizeAddress(trimmed);
  if (!/^https?:\/\/[^/?#]+\/?$/i.test(trimmed) || !address) {
    throw new Error("Enter an HTTP or HTTPS origin such as https://example.com, without a page path or query.");
  }
  return new URL(address).origin;
}

export function auditRedirectMap(csv: string, originInput = "", inventory = "") {
  if (csv.length > redirectInputLimit || inventory.length > redirectInputLimit) {
    throw new Error("Use up to 250,000 characters per input.");
  }
  const origin = readOrigin(originInput);
  const addressFormats = new Set<"path" | "url">();
  const normalize = (value: string) => {
    const address = normalizeAddress(value, origin);
    if (address) addressFormats.add(rootPath.test(value) ? "path" : "url");
    return address;
  };
  const rows = parseCsv(csv.replace(/^\uFEFF/, ""));
  const headingAliases = {
    source: ["source", "source_url", "source_path", "old_url", "from"],
    destination: ["destination", "destination_url", "destination_path", "target", "target_url", "new_url", "to"],
    status: ["status", "status_code", "redirect_type"]
  };
  const first = rows[0]?.fields.map((value) => value.toLowerCase().replaceAll(/\s+/g, "_")) ?? [];
  const sourceColumn = first.findIndex((value) => headingAliases.source.includes(value));
  const destinationColumn = first.findIndex((value) => headingAliases.destination.includes(value));
  const statusColumn = first.findIndex((value) => headingAliases.status.includes(value));
  const hasHeader = sourceColumn >= 0 && destinationColumn >= 0;
  if (!hasHeader && (sourceColumn >= 0 || destinationColumn >= 0 || statusColumn >= 0)) {
    throw new Error("Use both a source and destination column in the CSV header.");
  }
  const records = hasHeader ? rows.slice(1) : rows;
  if (!records.length) throw new Error("Add at least one redirect row.");
  if (records.length > redirectMapLimit) throw new Error(`Use up to ${redirectMapLimit.toLocaleString("en-US")} redirect rows per check.`);

  const issues: Issue[] = [];
  const groups = new Map<string, Rule[]>();
  for (const { line, fields } of records) {
    const rawSource = fields[hasHeader ? sourceColumn : 0] ?? "";
    const source = normalize(rawSource);
    const destination = normalize(fields[hasHeader ? destinationColumn : 1] ?? "");
    const status = fields[hasHeader ? statusColumn : 2] || "";
    const location = `CSV line ${line}`;
    if ((hasHeader ? fields.length !== first.length : fields.length < 2 || fields.length > 3) || !source || !destination) {
      issues.push({ type: "invalid", location, source: rawSource, detail: "Use one exact root-relative path or absolute HTTP(S) URL in each address cell and match the CSV column count." });
      continue;
    }
    if (status && !["301", "302", "303", "307", "308"].includes(status)) {
      issues.push({ type: "invalid", location, source, detail: "The optional status must be 301, 302, 303, 307 or 308. Leave it blank if undecided." });
      continue;
    }
    if (status && status !== "301" && status !== "308") {
      issues.push({ type: "temporary", location, source, detail: `Review HTTP ${status} if the move is permanent. Use 301 or 308 for an intended permanent redirect.` });
    }
    const rule = { line, source, destination, status };
    const group = groups.get(source);
    if (group) group.push(rule);
    else groups.set(source, [rule]);
  }

  const edges = new Map<string, Rule>();
  const conflicting = new Set<string>();
  for (const [source, group] of groups) {
    const firstRule = group[0];
    const conflict = group.some((rule) => rule.destination !== firstRule.destination || rule.status !== firstRule.status);
    if (conflict) conflicting.add(source);
    else edges.set(source, firstRule);

    if (group.length > 1) {
      issues.push({
        type: conflict ? "conflict" : "duplicate",
        location: `CSV line ${firstRule.line}`,
        source,
        detail: `${group.length} rules share this source. ${conflict ? "Choose one destination and status before tracing redirects through it." : "Keep one copy of the rule."}`
      });
    }
  }

  const traces = new Map<string, Trace>();
  for (const start of edges.keys()) {
    if (traces.has(start)) continue;
    const path = new Set<string>();
    let current = start;
    while (edges.has(current) && !traces.has(current) && !path.has(current)) {
      path.add(current);
      current = edges.get(current)!.destination;
    }
    let trace: Trace = traces.get(current) ?? (
      path.has(current) ? { kind: "loop" } : conflicting.has(current) ? { kind: "conflict" } : { kind: "end", target: current, hops: 0 }
    );
    for (const source of [...path].reverse()) {
      if (trace.kind === "end") trace = { ...trace, hops: trace.hops + 1 };
      traces.set(source, trace);
    }
  }

  for (const [source, rule] of edges) {
    const location = `CSV line ${rule.line}`;
    const trace = traces.get(source)!;
    if (rule.destination === source) {
      issues.push({ type: "self", location, source, detail: "The rule points back to the same URL." });
    } else if (trace.kind === "loop") {
      issues.push({ type: "loop", location, source, detail: `Following ${rule.destination} from this rule eventually revisits a URL in the map.` });
    } else if (trace.kind === "end" && trace.hops > 1) {
      issues.push({ type: "chain", location, source, detail: `${trace.hops} redirects lead to ${trace.target}. Check whether this source can point there directly.` });
    }
  }

  const oldUrls = new Set<string>();
  const inventoryRows = inventory.split(/\r\n|\r|\n/);
  let inventoryCount = 0;
  for (const [index, text] of inventoryRows.entries()) {
    const value = text.trim();
    if (!value) continue;
    if (++inventoryCount > redirectMapLimit) throw new Error(`Use up to ${redirectMapLimit.toLocaleString("en-US")} old URL lines per check.`);
    const source = normalize(value);
    const location = `Old URL list line ${index + 1}`;
    if (!source) {
      issues.push({ type: "invalid", location, source: value, detail: "Enter one exact HTTP(S) URL or root-relative path per line." });
      continue;
    }
    if (oldUrls.has(source)) continue;
    oldUrls.add(source);
    if (!groups.has(source)) {
      issues.push({ type: "missing", location, source, detail: "No valid rule starts at this URL. Confirm whether it stays, moves or is intentionally removed." });
    }
  }

  if (!origin && addressFormats.size > 1) {
    throw new Error("Enter a site origin to compare full URLs with root-relative paths, or use one address format throughout.");
  }

  return { rowCount: records.length, sourceCount: groups.size, inventoryCount: oldUrls.size, issues };
}

export type RedirectReport = ReturnType<typeof auditRedirectMap>;

function exportCell(value: string) {
  const safe = /^(?:\s*[=+\-@]|[\t\r\n])/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function redirectFindingsCsv(report: RedirectReport) {
  return [
    "issue,location,source,detail",
    ...report.issues.map((issue) => [redirectIssueLabels[issue.type], issue.location, issue.source, issue.detail].map(exportCell).join(","))
  ].join("\r\n") + "\r\n";
}
