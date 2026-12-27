export const sitemapInputLimit = 2_000_000;
export const sitemapUrlLimit = 10_000;
const sitemapNamespace = "http://www.sitemaps.org/schemas/sitemap/0.9";

function parsePageUrl(text: string) {
  if (!/^https?:\/\/[^/?#]/i.test(text) || /[\s\\#]/.test(text)) return null;
  try {
    const url = new URL(text);
    return url.username || url.password ? null : url;
  } catch {
    return null;
  }
}

export function parseSitemapXml(xml: string) {
  if (xml.length > sitemapInputLimit) throw new Error("Use a sitemap smaller than 2 million characters.");
  if (/<!DOCTYPE\b/i.test(xml)) throw new Error("Remove the DOCTYPE declaration from the XML.");
  const document = new DOMParser().parseFromString(xml, "application/xml");
  if (document.getElementsByTagNameNS("*", "parsererror").length) throw new Error("The XML could not be read. Paste or upload the original XML sitemap.");
  const root = document.documentElement;
  if (root.localName === "sitemapindex") throw new Error("This is a sitemap index. Open one of its child sitemap files and compare that file instead.");
  if (root.localName !== "urlset" || (root.namespaceURI && root.namespaceURI !== sitemapNamespace)) {
    throw new Error("Use an XML page sitemap with a <urlset> root.");
  }
  const urls: URL[] = [];
  for (const entry of root.children) {
    if (entry.localName !== "url" || entry.namespaceURI !== root.namespaceURI) continue;
    if (urls.length >= sitemapUrlLimit) throw new Error("Compare files with up to 10,000 page URLs each.");
    const locations = [...entry.children].filter((child) => child.localName === "loc" && child.namespaceURI === root.namespaceURI);
    const location = locations[0];
    const address = parsePageUrl(location?.textContent?.trim() || "");
    if (locations.length !== 1 || location.childElementCount || !address) {
      throw new Error(`Page entry ${urls.length + 1} needs one <loc> containing an absolute HTTP(S) URL without a fragment.`);
    }
    urls.push(address);
  }
  return urls;
}

function indexUrls(urls: URL[], ignoreOrigin: boolean) {
  const addresses = new Map<string, string>();
  let duplicates = 0;
  for (const url of urls) {
    const key = ignoreOrigin ? url.pathname + url.search : url.href;
    if (addresses.has(key)) {
      duplicates++;
      continue;
    }
    addresses.set(key, url.href);
  }
  return { addresses, duplicates };
}

export function compareSitemapUrls(before: URL[], after: URL[], ignoreOrigin = false) {
  const old = indexUrls(before, ignoreOrigin);
  const next = indexUrls(after, ignoreOrigin);
  const added = [...next.addresses].filter(([key]) => !old.addresses.has(key)).map(([, url]) => url);
  const removed = [...old.addresses].filter(([key]) => !next.addresses.has(key)).map(([, url]) => url);
  return {
    added,
    removed,
    matched: old.addresses.size - removed.length,
    oldDuplicates: old.duplicates,
    newDuplicates: next.duplicates
  };
}

export type SitemapComparisonResult = ReturnType<typeof compareSitemapUrls>;

export function sitemapChangesCsv(result: SitemapComparisonResult) {
  const rows = [
    ...result.added.map((url) => `added,"${url.replaceAll('"', '""')}"`),
    ...result.removed.map((url) => `removed,"${url.replaceAll('"', '""')}"`)
  ];
  return ["change,url", ...rows, ""].join("\r\n");
}
