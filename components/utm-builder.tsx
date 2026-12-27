"use client";

import { useState } from "react";
import { MarketingToolCopy } from "@/components/marketing-tool-copy";
import { buildUtmLink, campaignFields, readWebAddress, type CampaignTags } from "@/lib/marketing-tools";

const emptyTags: CampaignTags = {
  utm_source: "", utm_medium: "", utm_campaign: "", utm_content: "", utm_term: "", utm_id: ""
};

export function UtmBuilder() {
  const [destination, setDestination] = useState("");
  const [tags, setTags] = useState(emptyTags);
  const address = readWebAddress(destination);
  const invalid = Boolean(destination.trim() && !address);
  const generated = buildUtmLink(destination, tags);
  const existingTags = address && campaignFields.some(({ key }) => address.searchParams.has(key));

  return (
    <div className="marketing-workspace">
      <section className="marketing-panel" aria-labelledby="campaign-fields-title">
        <div className="marketing-panel-heading">
          <h2 id="campaign-fields-title">Campaign details</h2>
          <button className="button button-secondary" type="button" onClick={() => {
            setDestination("https://example.com/resources?format=pdf#downloads");
            setTags({ ...emptyTags, utm_source: "newsletter", utm_medium: "email", utm_campaign: "winter_launch", utm_content: "header_button" });
          }}>Load example</button>
        </div>
        <label htmlFor="campaign-url">Landing page URL</label>
        <input id="campaign-url" type="text" inputMode="url" autoComplete="off" spellCheck={false} placeholder="https://example.com/resources" maxLength={10000} value={destination} aria-required="true" aria-invalid={invalid} aria-describedby={invalid ? "campaign-url-error" : undefined} onChange={(event) => setDestination(event.target.value)} />
        {invalid ? <p id="campaign-url-error" className="marketing-hint" role="alert">Enter a full HTTP or HTTPS URL without embedded credentials.</p> : null}
        {existingTags ? <button className="marketing-inline-button" type="button" onClick={() => {
          const current = { ...emptyTags };
          for (const { key } of campaignFields) current[key] = address.searchParams.get(key) ?? "";
          setTags(current);
        }}>Fill fields from existing UTM tags</button> : null}
        <div className="marketing-campaign-fields">
          {campaignFields.map(({ key, label, example, required }) => <div key={key}>
            <label htmlFor={key}>{label}{required ? null : <span> (optional)</span>}</label>
            <input id={key} type="text" autoComplete="off" maxLength={500} spellCheck={false} placeholder={example} value={tags[key]} aria-required={required} onChange={(event) => setTags({ ...tags, [key]: event.target.value })} />
          </div>)}
        </div>
      </section>
      <section className="marketing-panel marketing-output" aria-labelledby="campaign-output-title">
        <h2 id="campaign-output-title">Tagged campaign link</h2>
        <p className="marketing-hint">Your landing page parameters and fragment stay in place. The UTM fields above replace their matching tags.</p>
        {generated ? <MarketingToolCopy id="campaign-output" label="Generated URL" action="Copy campaign URL" rows={4} value={generated} /> : <p>Enter the landing page URL, source, medium and campaign name to generate a link.</p>}
        <p className="marketing-hint">The builder processes your input in this tab. Use the result in your campaign after checking the destination.</p>
      </section>
    </div>
  );
}
