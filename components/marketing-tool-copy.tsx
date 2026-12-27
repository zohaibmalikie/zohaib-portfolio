"use client";

import { useRef, useState } from "react";
import { Copy } from "lucide-react";

export function MarketingToolCopy({ id, label, action, value, rows = 3 }: {
  id: string;
  label: string;
  action: string;
  value: string;
  rows?: number;
}) {
  const [feedback, setFeedback] = useState<{ value: string; message: string } | null>(null);
  const output = useRef<HTMLTextAreaElement>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback({ value, message: "Copied to clipboard." });
    } catch {
      output.current?.focus();
      output.current?.select();
      setFeedback({ value, message: "Select and copy the output using your keyboard or device menu." });
    }
  }

  return (
    <div className="marketing-copy">
      <label htmlFor={id}>{label}</label>
      <textarea ref={output} id={id} value={value} readOnly rows={rows} spellCheck={false} />
      <button type="button" className="button button-primary" onClick={copy} disabled={!value}>
        <Copy size={16} aria-hidden="true" /> {action}
      </button>
      <p role="status" className="marketing-hint">{feedback?.value === value ? feedback.message : ""}</p>
    </div>
  );
}
