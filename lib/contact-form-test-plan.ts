export type ContactFormConfiguration = {
  delivery: "email" | "crm" | "draft";
  storage: "yes" | "no" | "unknown";
  duplicates: "confirmed" | "no" | "unknown";
  uploads: "yes" | "no";
};
export type ContactFormCheck = {
  id: string;
  title: string;
  procedure: string;
  expected: string;
};
export const defaultContactFormConfiguration: ContactFormConfiguration = {
  delivery: "email",
  storage: "unknown",
  duplicates: "unknown",
  uploads: "no",
};
export const deliveryLabels = {
  email: "Email notification",
  crm: "CRM record",
  draft: "Email or WhatsApp draft",
};
export const storageLabels = {
  yes: "Yes, a record is stored",
  no: "No stored enquiry",
  unknown: "Not sure yet",
};
export const duplicateLabels = {
  confirmed: "A policy is configured",
  no: "Not configured",
  unknown: "Not sure yet",
};
export function buildContactFormTestPlan(
  config: ContactFormConfiguration,
): ContactFormCheck[] {
  const checks: ContactFormCheck[] = [
    {
      id: "valid",
      title: "Follow one controlled enquiry",
      procedure:
        "In staging, use synthetic details and an owner-controlled destination. Follow one reference from the form to its promised acceptance boundary.",
      expected:
        config.delivery === "draft"
          ? "A reviewable draft contains the correct brief. No message is reported as delivered by the website."
          : "The agreed destination accepts the request and provides enough evidence to locate that same enquiry.",
    },
    {
      id: "validation",
      title: "Exercise missing and invalid fields",
      procedure:
        config.delivery === "draft"
          ? "Leave required fields empty, then correct them. Check labels and preserve valid entries when displaying useful errors."
          : "Try missing and invalid fields with synthetic data in staging. Check field feedback and ask your developer to verify the server returns the expected validation errors.",
      expected:
        config.delivery === "draft"
          ? "Incomplete input has clear feedback; preparing a draft preserves the valid information."
          : "The server rejects invalid requests safely. Field feedback identifies corrections without erasing valid entries.",
    },
    {
      id: "accessibility",
      title: "Complete the journey by keyboard and mobile",
      procedure:
        "Navigate labels, fields, buttons and result feedback using only the keyboard. Repeat at a narrow mobile viewport and enlarged text.",
      expected:
        "Focus remains visible, controls do not clip, and the result or error can be reached and understood.",
    },
    {
      id: "recovery",
      title: "Check an interrupted handoff",
      procedure:
        config.delivery === "draft"
          ? "Cancel the external app handoff or use a device without a configured email app. Return to the website."
          : "Simulate a timeout or unavailable downstream dependency in a controlled environment. Reconcile whether acceptance occurred before retrying.",
      expected:
        config.delivery === "draft"
          ? "The brief remains available to review or copy, with an alternative contact route and no false sent confirmation."
          : "An owner can distinguish accepted work from a failed request. Retries are bounded and do not blindly repeat side effects.",
    },
  ];
  if (config.delivery === "draft")
    checks.push({
      id: "handoff",
      title: "Verify the external draft",
      procedure:
        "Compare the prepared brief with the email or messaging draft. Include punctuation and line breaks, then cancel without sending.",
      expected:
        "The destination and content are correct. The interface explains that the visitor must review and send the message in the chosen app.",
    });
  if (config.delivery === "email")
    checks.push({
      id: "email",
      title: "Distinguish email acceptance and delivery",
      procedure:
        "With approved test configuration, inspect sender verification, recipient and provider events. Exercise a rejected or delayed notification using supported test facilities.",
      expected:
        "Provider acceptance is separate from recipient-server delivery. A recovery owner sees failures; delivery is not presented as proof of reading or qualification.",
    });
  if (config.delivery === "crm")
    checks.push({
      id: "crm",
      title: "Verify the actual CRM record",
      procedure:
        "Use a controlled synthetic request to inspect field mapping, assignment and the source reference in the intended CRM environment.",
      expected:
        "One correctly assigned record contains the agreed fields and can be reconciled with its source. A successful HTTP response alone is insufficient evidence.",
    });
  checks.push(
    config.storage === "yes"
      ? {
          id: "storage",
          title: "Locate the accepted enquiry",
          procedure:
            "After a controlled acceptance, find its reference in the agreed record store. Simulate notification failure separately.",
          expected:
            "An authorized owner can locate the original record without relying on notification delivery. Access and retention follow the agreed policy.",
        }
      : {
          id: "storage",
          title:
            config.storage === "unknown"
              ? "Confirm where enquiries are retained"
              : "Define recovery without a stored record",
          procedure:
            "Document which system, if any, holds the accepted enquiry and who investigates a missing notification. Use identifiers rather than copying private messages into analytics.",
          expected:
            "The acceptance and recovery contract is explicit. A draft-only website does not imply server storage, and uncertainty is recorded rather than treated as a passed check.",
        },
  );
  checks.push({
    id: "duplicates",
    title:
      config.duplicates === "confirmed"
        ? "Verify the configured duplicate policy"
        : "Agree and test repeated-submission behavior",
    procedure:
      config.delivery === "draft"
        ? "Prepare the same brief twice and inspect the handoffs. Agree what happens if the visitor sends it more than once in the external app."
        : "In staging, repeat one submission and reconcile the destination before retrying an uncertain request. Include overlapping requests where the scope requires it.",
    expected:
      config.delivery === "draft"
        ? "The website does not claim that it can prevent duplicates in another app. The business has a way to recognize repeated enquiries."
        : "The observed result matches the agreed duplicate policy. A disabled button alone is not treated as server-side duplicate protection.",
  });
  if (config.uploads === "yes")
    checks.push({
      id: "uploads",
      title: "Test file limits and access",
      procedure:
        "Use harmless synthetic files at the permitted size/type boundaries. Exercise rejection, removal and authorized retrieval in the environment that actually receives uploads.",
      expected:
        "Unsupported or oversized files are rejected safely; accepted files have appropriate access controls and retention. A draft handoff does not imply that the website transmits attachments.",
    });
  return checks;
}
export function serializeContactFormTestPlan(
  config: ContactFormConfiguration,
): string {
  const checks = buildContactFormTestPlan(config);
  return [
    "CONTACT FORM TEST PLAN",
    "Proposed checks only — no tests have been executed by this tool.",
    "Use staging, synthetic data and owner-controlled destinations. Agree any production test with the business owner.",
    "",
    `Delivery: ${deliveryLabels[config.delivery]}`,
    `Storage: ${storageLabels[config.storage]}`,
    `Duplicate handling: ${duplicateLabels[config.duplicates]}`,
    `File uploads: ${config.uploads === "yes" ? "Yes" : "No"}`,
    "",
    ...checks.flatMap((check, index) => [
      `${index + 1}. ${check.title}`,
      `Procedure: ${check.procedure}`,
      `Expected: ${check.expected}`,
      "Result: Not yet tested",
      "",
    ]),
    "Tool: https://www.zohaibramzan.com/tools/contact-form-test-plan",
    "Need implementation help? https://www.zohaibramzan.com/services/" +
      (config.delivery === "crm"
        ? "workflow-implementation-or-repair"
        : "react-nextjs-frontends"),
  ].join("\n");
}
