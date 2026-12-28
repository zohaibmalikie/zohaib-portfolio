export const jsonLimit = 1_000_000;
type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function selectRecords(value: unknown, pointer: string): unknown {
  if (!pointer) return value;
  if (!pointer.startsWith("/") || /~(?![01])/.test(pointer)) {
    throw new Error("Use a JSON Pointer such as /data/items.");
  }

  for (const token of pointer.slice(1).split("/")) {
    const key = token.replaceAll("~1", "/").replaceAll("~0", "~");
    if (isRecord(value) && Object.hasOwn(value, key)) {
      value = value[key];
    } else if (Array.isArray(value) && /^(0|[1-9]\d*)$/.test(key) && Number(key) < value.length) {
      value = value[Number(key)];
    } else {
      throw new Error("That records path does not exist in the JSON.");
    }
  }
  return value;
}

function flatten(row: JsonRecord, parent: string | undefined, cells: Map<string, unknown>, depth = 0) {
  if (depth > 30) throw new Error("Use up to 30 levels of nested objects, or turn off flattening.");
  for (const [key, value] of Object.entries(row)) {
    const escaped = key.replaceAll("\\", "\\\\").replaceAll(".", "\\.");
    const column = parent === undefined ? escaped : parent + "." + escaped;
    if (isRecord(value) && Object.keys(value).length) flatten(value, column, cells, depth + 1);
    else cells.set(column, value);
  }
}

function csvField(value: unknown, protect = true) {
  let text = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
  if (protect && typeof value === "string" && /^(?:\s*[=+\-@＝＋－＠]|[\t\r\n])/u.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function jsonToCsv(input: string, pointer: string, flattenObjects: boolean) {
  if (input.length > jsonLimit) throw new Error("Use a JSON document under one million characters.");
  if (!input.trim()) throw new Error("Paste JSON or choose a JSON file first.");

  let json: unknown;
  try {
    json = JSON.parse(input.replace(/^\uFEFF/, ""));
  } catch {
    throw new Error("Invalid JSON. Check for missing quotes, commas or brackets.");
  }
  const selected = selectRecords(json, pointer.trim());
  const records = Array.isArray(selected) ? selected : [selected];
  if (!records.length || !records.every(isRecord)) throw new Error("Choose a JSON object or a nonempty array of objects.");
  if (records.length > 5000) throw new Error("Convert up to 5,000 records at a time.");

  const columns = new Set<string>();
  const rows = records.map((record) => {
    const cells = new Map<string, unknown>();
    if (flattenObjects) flatten(record, undefined, cells);
    else for (const [key, value] of Object.entries(record)) cells.set(key, value);
    for (const key of cells.keys()) {
      columns.add(key);
      if (columns.size > 150) throw new Error("Convert up to 150 columns at a time.");
    }
    return cells;
  });

  const headers = [...columns];
  if (!headers.length) throw new Error("The selected records have no fields to export.");
  const header = headers.map((key) => csvField(key)).join(",");
  const lines = rows.map((row) => headers.map((key) => csvField(row.get(key))).join(","));
  return {
    csv: [header, ...lines, ""].join("\r\n"),
    preview: [header, ...lines.slice(0, 8)].join("\n").slice(0, 6000),
    rows: rows.length,
    columns: headers.length
  };
}
