"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ArrowDownToLine, ArrowRight, RotateCcw } from "lucide-react";
import {
  buildContactFormTestPlan,
  defaultContactFormConfiguration,
  deliveryLabels,
  duplicateLabels,
  serializeContactFormTestPlan,
  storageLabels,
  type ContactFormConfiguration,
} from "@/lib/contact-form-test-plan";

export function ContactFormTestPlan() {
  const id = useId();
  const [config, setConfig] = useState<ContactFormConfiguration>(
    defaultContactFormConfiguration,
  );
  const [downloadStatus, setDownloadStatus] = useState("");
  const checks = buildContactFormTestPlan(config);
  const plan = serializeContactFormTestPlan(config);
  function update<K extends keyof ContactFormConfiguration>(
    key: K,
    value: ContactFormConfiguration[K],
  ) {
    setConfig((previous) => ({ ...previous, [key]: value }));
    setDownloadStatus("");
  }
  function download() {
    let url: string | undefined;
    let link: HTMLAnchorElement | undefined;
    try {
      url = URL.createObjectURL(
        new Blob([plan], { type: "text/plain;charset=utf-8" }),
      );
      link = document.createElement("a");
      link.href = url;
      link.download = "contact-form-test-plan.txt";
      document.body.appendChild(link);
      link.click();
      setDownloadStatus(
        "Download requested. If it does not appear, open the text version below and copy your plan.",
      );
    } catch {
      setDownloadStatus(
        "Downloading is unavailable. Open the text version below and select your plan to copy it.",
      );
    } finally {
      link?.remove();
      if (url) {
        const downloadUrl = url;
        window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      }
    }
  }
  return (
    <section
      className="contact-plan-workbench"
      aria-labelledby={`${id}-heading`}
    >
      <div
        className="contact-plan-journey"
        role="group"
        aria-label="Enquiry journey"
      >
        <span>
          <strong>Visitor’s form</strong>
        </span>
        <ArrowRight aria-hidden="true" size={18} />
        <span>
          <strong>Acceptance</strong>
        </span>
        <ArrowRight aria-hidden="true" size={18} />
        <span>
          <strong>
            {config.delivery === "crm"
              ? "CRM record"
              : config.delivery === "draft"
                ? "External draft"
                : "Business inbox"}
          </strong>
        </span>
      </div>
      <div className="contact-plan-grid">
        <div className="contact-plan-config">
          <h2 id={`${id}-heading`}>How does your form work?</h2>
          <p>
            Choose what you know. “Not sure” becomes a useful verification step.
          </p>
          <div className="contact-plan-fields">
            <label htmlFor={`${id}-delivery`}>
              Where should an enquiry go?
              <select
                id={`${id}-delivery`}
                value={config.delivery}
                onChange={(event) =>
                  update(
                    "delivery",
                    event.target.value as ContactFormConfiguration["delivery"],
                  )
                }
              >
                {Object.entries(deliveryLabels).map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor={`${id}-storage`}>
              Is an enquiry record stored?
              <select
                id={`${id}-storage`}
                value={config.storage}
                onChange={(event) =>
                  update(
                    "storage",
                    event.target.value as ContactFormConfiguration["storage"],
                  )
                }
              >
                {Object.entries(storageLabels).map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor={`${id}-duplicates`}>
              How are repeated submissions handled?
              <select
                id={`${id}-duplicates`}
                value={config.duplicates}
                onChange={(event) =>
                  update(
                    "duplicates",
                    event.target
                      .value as ContactFormConfiguration["duplicates"],
                  )
                }
              >
                {Object.entries(duplicateLabels).map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor={`${id}-uploads`}>
              Can visitors attach files?
              <select
                id={`${id}-uploads`}
                value={config.uploads}
                onChange={(event) =>
                  update(
                    "uploads",
                    event.target.value as ContactFormConfiguration["uploads"],
                  )
                }
              >
                <option value="no">No file uploads</option>
                <option value="yes">Yes, files are accepted</option>
              </select>
            </label>
          </div>
          <button
            type="button"
            className="contact-plan-reset"
            onClick={() => {
              setConfig(defaultContactFormConfiguration);
              setDownloadStatus("");
            }}
          >
            <RotateCcw size={15} aria-hidden="true" /> Reset choices
          </button>
          <p className="contact-plan-private">
            No signup. No website scanning.
            <br />
            Your choices stay in this browser.
          </p>
        </div>
        <div className="contact-plan-output">
          <div className="contact-plan-output-heading">
            <div>
              <h2>Your test checklist</h2>
            </div>
            <span className="contact-plan-count" aria-hidden="true">
              {String(checks.length).padStart(2, "0")}
              <small>checks</small>
            </span>
          </div>
          <p className="contact-plan-summary" role="status" aria-live="polite">
            {checks.length} proposed checks for{" "}
            {deliveryLabels[config.delivery].toLowerCase()}. Storage:{" "}
            {storageLabels[config.storage].toLowerCase()}. Duplicate handling:{" "}
            {duplicateLabels[config.duplicates].toLowerCase()}.{" "}
            {config.uploads === "yes"
              ? "Includes file checks."
              : "No file checks."}{" "}
            Not yet tested.
          </p>
          <ol className="contact-plan-checks">
            {checks.map((check, index) => (
              <li key={check.id}>
                <span className="contact-plan-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{check.title}</h3>
                  <p>{check.procedure}</p>
                  <p className="contact-plan-expected">
                    <strong>Expected</strong> {check.expected}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <div className="contact-plan-export">
            <button
              className="button button-primary"
              type="button"
              onClick={download}
            >
              <ArrowDownToLine size={18} aria-hidden="true" /> Download my test
              plan
            </button>
            <p>Plain text. Ready to share with your developer.</p>
            <p role="status">{downloadStatus}</p>
            <details>
              <summary>View or manually copy the text plan</summary>
              <pre>{plan}</pre>
            </details>
          </div>
          <aside className="contact-plan-help">
            <h3>Need someone to implement the fixes?</h3>
            <p>
              Bring the expected outcome and a sanitized example. We can agree a
              focused website or integration repair.
            </p>
            <Link
              href={`/contact?service=${config.delivery === "crm" ? "workflow-implementation-or-repair" : "react-nextjs-frontends"}`}
              className="contact-plan-enquiry"
            >
              Discuss my enquiry journey{" "}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </div>
      <noscript>
        <p className="contact-plan-noscript">
          The default email checklist is shown above. JavaScript is required to
          change choices or download it. You can use the displayed checks or{" "}
          <a href="/contact">discuss a form review</a>.
        </p>
      </noscript>
    </section>
  );
}
