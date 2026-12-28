import { redirectChecker } from "./redirect-map-tool";

export const contactFormPlanner = {
  path: "/tools/contact-form-test-plan",
  name: "Contact Form Test Plan Builder",
  description: "Build and download a free contact form testing checklist for email delivery, CRM records, or email and WhatsApp drafts."
};

export const sitemapComparison = {
  path: "/tools/sitemap-comparison",
  name: "XML Sitemap Comparison Tool",
  description: "Compare two XML sitemaps to find added, removed and unchanged URLs. Review website changes and download the results for free."
};

export const utmBuilder = {
  path: "/tools/utm-builder",
  name: "UTM Builder",
  description: "Create UTM links for GA4 campaigns. Add source, medium and campaign tags, preserve existing URL parameters, and copy your tagged link for free."
};

export const serpPreview = {
  path: "/tools/serp-preview",
  name: "SERP Preview Tool",
  description: "Preview a Google search snippet on desktop and mobile, check your title and meta description as you type, and copy the HTML tags for free."
};

export const jsonToCsvTool = {
  path: "/tools/json-to-csv",
  name: "JSON to CSV Converter",
  description: "Convert JSON to CSV online for free. Flatten nested objects, select records inside an API response and download CSV in your browser."
};

export const cmsPublishingChecklist = {
  path: "/tools/cms-publishing-checklist",
  name: "CMS Publishing Checklist Builder",
  description: "Generate a free CMS publishing workflow checklist. Customize draft review, approval, live verification and URL changes, then download it."
};

export const websiteTools = [
  cmsPublishingChecklist, jsonToCsvTool, contactFormPlanner, sitemapComparison, redirectChecker, utmBuilder, serpPreview
];
