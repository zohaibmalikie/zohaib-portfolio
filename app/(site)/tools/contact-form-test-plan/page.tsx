import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ContactFormTestPlan } from "@/components/contact-form-test-plan";
import { JsonLd } from "@/components/json-ld";
import { contactFormToolFaqs } from "@/lib/contact-form-tool-content";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { contactFormPlanner } from "@/lib/website-tools";
import "@/components/contact-form-test-plan.css";

const { path, name, description } = contactFormPlanner;
export const metadata = buildMetadata({
  title: "Free Contact Form Testing Checklist Builder | Zohaib Ramzan",
  description,
  path,
});

export default function ContactFormTestPlanPage() {
  return (
    <main id="main-content" className="main contact-plan-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name,
          url: absoluteUrl(path),
          description,
          applicationCategory: "DeveloperApplication",
          operatingSystem: "Any",
          browserRequirements:
            "JavaScript is required to change choices and download the plan; a default checklist is available without JavaScript.",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: absoluteUrl("/"),
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Tools",
              item: absoluteUrl("/tools"),
            },
            {
              "@type": "ListItem",
              position: 3,
              name: "Contact form test plan",
              item: absoluteUrl(path),
            },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: contactFormToolFaqs.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }}
      />
      <header className="page-hero">
        <div className="container">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Tools", href: "/tools" },
              { label: "Contact form test plan" },
            ]}
          />
          <div className="page-heading">
            <h1>
              Contact Form
              <br />
              <span className="text-accent">Test Plan Builder</span>
            </h1>
          </div>
          <p className="lead">
            Build and download a checklist for your website’s email, CRM, or
            WhatsApp enquiry flow.
          </p>
        </div>
      </header>
      <section
        className="section"
        style={{ paddingTop: 12 }}
        aria-label="Build your contact form testing checklist"
      >
        <div className="container">
          <ContactFormTestPlan />
        </div>
      </section>
      <section className="section section-muted">
        <div className="container contact-plan-method">
          <div>
            <h2>How to test your contact form</h2>
            <p>
              Use the plan to record expected and observed outcomes before
              launch.
            </p>
          </div>
          <div>
            <ol>
              <li>
                <strong>Describe the handoff.</strong> Choose the destination,
                storage and repeated-submission behavior. Include file uploads
                if they are part of your form.
              </li>
              <li>
                <strong>Take the plan to staging.</strong> Use synthetic records
                and owner-controlled destinations. Agree any production
                verification with the business owner first.
              </li>
              <li>
                <strong>Record what actually happens.</strong> Compare the
                observed outcome with each expected result. Keep private
                evidence separate from the downloadable template.
              </li>
            </ol>
            <p>
              For missing enquiries, start with the{" "}
              <Link href="/blog/contact-form-not-sending-enquiries">
                contact-form delivery troubleshooting guide
              </Link>
              . For labels, errors and keyboard flow, use the{" "}
              <Link href="/blog/accessible-contact-form-checklist">
                accessible contact form checklist
              </Link>
              .
            </p>
            <p>
              Implementation can be scoped through{" "}
              <Link href="/services/react-nextjs-frontends">
                website and CMS development
              </Link>{" "}
              or{" "}
              <Link href="/services/workflow-implementation-or-repair">
                workflow and API integration repair
              </Link>
              .
            </p>
            <div className="contact-plan-sources">
              <p>
                <strong>Method and primary references</strong>
              </p>
              <ul>
                <li>
                  <a href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation">
                    MDN: client-side form validation
                  </a>{" "}
                  — browser feedback and the need for server validation.
                </li>
                <li>
                  <a href="https://www.w3.org/WAI/tutorials/forms/notifications/">
                    W3C: form notifications
                  </a>{" "}
                  — useful errors and understandable completion feedback.
                </li>
                <li>
                  <a href="https://resend.com/docs/webhooks/event-types">
                    Resend: email event types
                  </a>{" "}
                  — one provider’s acceptance and delivery distinctions, not a
                  required vendor.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container contact-plan-faqs">
          <h2>Contact form testing questions</h2>
          {contactFormToolFaqs.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
