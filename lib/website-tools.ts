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

export const websiteTools = [contactFormPlanner, sitemapComparison, redirectChecker];
