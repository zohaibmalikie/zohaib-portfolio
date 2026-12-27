export const campaignFields = [
  { key: "utm_source", label: "Campaign source", example: "newsletter", required: true },
  { key: "utm_medium", label: "Campaign medium", example: "email", required: true },
  { key: "utm_campaign", label: "Campaign name", example: "winter_launch", required: true },
  { key: "utm_content", label: "Campaign content", example: "header_button", required: false },
  { key: "utm_term", label: "Campaign term", example: "search keyword", required: false },
  { key: "utm_id", label: "Campaign ID", example: "release-26", required: false }
] as const;

export type CampaignTags = Record<(typeof campaignFields)[number]["key"], string>;

export function readWebAddress(value: string) {
  const input = value.trim();
  if (!/^https?:\/\/[^/?#]/i.test(input) || /[\s\\]/.test(input)) return null;
  try {
    const url = new URL(input);
    return url.username || url.password ? null : url;
  } catch {
    return null;
  }
}

export function buildUtmLink(destination: string, tags: CampaignTags) {
  const url = readWebAddress(destination);
  if (!url || campaignFields.some(({ key, required }) => required && !tags[key].trim())) return null;

  const query = url.search.slice(1).split("&").filter((part) => {
    if (!part) return false;
    const key = new URLSearchParams(part).keys().next().value;
    return !campaignFields.some((field) => field.key === key);
  });
  const campaign = new URLSearchParams();
  for (const { key } of campaignFields) {
    const value = tags[key].trim();
    if (value) campaign.set(key, value);
  }
  url.search = [...query, campaign.toString()].join("&");
  return url.href;
}

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export function buildSnippetTags(title: string, description: string) {
  const tags: string[] = [];
  if (title.trim()) tags.push(`<title>${escapeHtml(title.trim())}</title>`);
  if (description.trim()) tags.push(`<meta name="description" content="${escapeHtml(description.trim())}">`);
  return tags.join("\n");
}
