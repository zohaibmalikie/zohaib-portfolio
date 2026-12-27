export const contactFormToolFaqs = [
  {
    question: "Does this tool test my live contact form?",
    answer:
      "No. It builds a proposed checklist from the configuration you choose. It does not visit your website, submit a form, send a message or verify delivery. Run the checks in an authorized test environment and record the actual evidence separately.",
  },
  {
    question: "Is the contact form test plan free to download?",
    answer:
      "Yes. Generate and download the plain-text plan without an account or email address. The choices stay in your browser and are not saved by this tool. You can also select and copy the plan if downloading is unavailable.",
  },
  {
    question: "Can I use this for email, CRM and WhatsApp forms?",
    answer:
      "Yes. Select the delivery model to get the appropriate checks. An email or WhatsApp draft handoff needs different acceptance criteria from a server-backed email notification or a CRM record. The plan makes those boundaries explicit.",
  },
  {
    question:
      "Does a successful email API response mean an enquiry was received?",
    answer:
      "Not necessarily. Check the provider's status definition. API acceptance, delivery to a recipient mail server, a human reading the message and a qualified enquiry are separate events. A test plan should verify the boundary the website actually promises.",
  },
  {
    question: "What should I do when a proposed check fails?",
    answer:
      "Keep the relevant reference, expected outcome and observed result in a private report, then identify the owner of the failed step. Share a sanitized description when requesting help; do not send passwords, API keys or customer messages through a public enquiry form.",
  },
];
