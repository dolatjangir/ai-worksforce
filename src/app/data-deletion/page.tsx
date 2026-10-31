
import type { Metadata } from "next";
import Link from "next/link";

const SITE_URL = "https://www.aiworksforce.com";
const CONTACT_EMAIL = "awfiexperts@aiworksforce.com";

export const metadata: Metadata = {
  title: "User Data Deletion | AI WorksForce",
  description:
    "Learn how to request deletion of your personal data from AI WorksForce, including information associated with supported WhatsApp Business integrations.",
  alternates: {
    canonical: `${SITE_URL}/data-deletion`,
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "User Data Deletion | AI WorksForce",
    description:
      "Request deletion of personal information associated with AI WorksForce services.",
    url: `${SITE_URL}/data-deletion`,
    siteName: "AI WorksForce",
    type: "website",
  },
};

const steps = [
  {
    number: "01",
    title: "Submit Your Request",
    description:
      "Contact our team through the email button below and tell us that you want your personal data deleted.",
  },
  {
    number: "02",
    title: "Provide Account Details",
    description:
      "Provide the email address or phone number associated with your information. Do not share passwords, OTPs or access tokens.",
  },
  {
    number: "03",
    title: "Request Verification",
    description:
      "Our team may ask for additional information to verify your identity or your authority to request deletion.",
  },
  {
    number: "04",
    title: "Review and Deletion",
    description:
      "We review the relevant records and process eligible deletion requests in accordance with applicable laws and retention obligations.",
  },
];

const dataCategories = [
  "Account and profile information",
  "Contact details and communication preferences",
  "WhatsApp integration-related personal data",
  "Customer support conversations",
  "CRM records containing personal information",
  "Other personal data processed through our services",
];

const emailSubject = encodeURIComponent(
  "User Data Deletion Request"
);

const emailBody = encodeURIComponent(
  "Hello AI WorksForce Team,\n\n" +
    "I would like to request deletion of my personal data.\n\n" +
    "Registered email or phone number:\n" +
    "Service used:\n" +
    "Data I would like deleted:\n\n" +
    "Please advise me of the next steps.\n\n" +
    "Thank you."
);

const mailtoLink =
  `mailto:${CONTACT_EMAIL}?subject=${emailSubject}&body=${emailBody}`;

function CheckIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="34"
      height="34"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 7L2 7" />
    </svg>
  );
}

export default function DataDeletionPage() {
  return (
    <main className="min-h-screen bg-[#f7f9fc] text-slate-800">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-3"
            aria-label="AI WorksForce home"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
              AI
            </div>

            <div>
              <p className="text-lg font-bold tracking-tight text-slate-900">
                AI WorksForce
              </p>
              <p className="text-xs text-slate-500">
                Powered by AWFI Engine™
              </p>
            </div>
          </Link>

          <Link
            href="/"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-blue-600"
          >
            Back to Home
          </Link>
        </div>
      </header>

      {/* Hero */}
    
{/* Data Deletion Instructions */}
<section className="rounded-2xl border border-blue-200 bg-white p-7 shadow-sm sm:p-10">
  <div className="mb-6">
    <span className="inline-block rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold text-blue-700">
      DATA PRIVACY
    </span>

    <h2 className="mt-4 text-2xl font-bold text-slate-950 sm:text-3xl">
      How to Request Data Deletion
    </h2>

    <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
      AI WorksForce Intelligence Private Limited respects
      your privacy and provides a simple process to request
      deletion of your personal data.
    </p>
  </div>

  <div className="space-y-5">
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
      <h3 className="font-semibold text-slate-900">
        1. Send an Email
      </h3>
      <p className="mt-2 text-sm leading-7 text-slate-600">
        Send your data deletion request to:
      </p>
      <p className="mt-2 break-all font-semibold text-blue-700">
        awfiexperts@aiworksforce.com
      </p>
    </div>

    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
      <h3 className="font-semibold text-slate-900">
        2. Use the Following Subject
      </h3>
      <p className="mt-2 text-sm text-slate-600">
        Data Deletion Request
      </p>
    </div>

    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
      <h3 className="font-semibold text-slate-900">
        3. Provide Relevant Details
      </h3>
      <p className="mt-2 text-sm leading-7 text-slate-600">
        Include your registered email address or phone number,
        the service you used, and a description of the
        personal data you want deleted.
      </p>
      <p className="mt-2 text-xs text-slate-500">
        Please do not share passwords, OTPs, or API tokens.
      </p>
    </div>

    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
      <h3 className="font-semibold text-slate-900">
        4. Verification and Processing
      </h3>
      <p className="mt-2 text-sm leading-7 text-slate-600">
        Our team will review your request, verify your
        identity where necessary, and process eligible
        deletion requests according to applicable laws
        and data retention obligations.
      </p>
    </div>
  </div>

  <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-5">
    <p className="text-sm leading-7 text-slate-700">
      <strong>Important:</strong> Where we process personal
      data on behalf of a business customer, we may need
      to coordinate with that business to complete your
      request. Certain records may be retained where
      legally required or permitted.
    </p>
  </div>
</section>


      <div className="mx-auto max-w-5xl space-y-8 px-5 py-12 sm:px-8 sm:py-16">
        {/* Introduction */}
        <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          <h2 className="text-2xl font-bold text-slate-950">
            Your Privacy Matters
          </h2>

          <div className="mt-4 space-y-4 text-sm leading-8 text-slate-600 sm:text-base">
            <p>
              AI WorksForce Intelligence Private Limited
              (&quot;AI WorksForce&quot;, &quot;AWFI&quot;,
              &quot;we&quot;, or &quot;our&quot;) respects
              your privacy and provides a way for individuals
              to request deletion of personal data associated
              with our services.
            </p>

            <p>
              These instructions apply to relevant personal data
              processed through our AI automation services,
              customer communication tools, and supported
              WhatsApp Business integrations.
            </p>

            <p>
              If your information is processed by us on behalf
              of another business, we may need to coordinate
              with that business to handle your request.
            </p>
          </div>
        </section>

        {/* Steps */}
        <section
          className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9"
          aria-labelledby="request-steps-heading"
        >
          <div className="mb-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-blue-600">
              Simple Request Process
            </p>

            <h2
              id="request-steps-heading"
              className="text-2xl font-bold text-slate-950"
            >
              How to Request Data Deletion
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-500">
              Follow these steps to submit a personal data
              deletion request.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-6"
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-blue-700">
                  {step.number}
                </div>

                <h3 className="text-base font-semibold text-slate-900">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Data Categories */}
        <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          <h2 className="text-2xl font-bold text-slate-950">
            What Data Can Be Requested for Deletion?
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-600">
            Depending on the services used, relevant personal
            data may include:
          </p>

          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {dataCategories.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm leading-6 text-slate-700"
              >
                <span className="mt-0.5 shrink-0 text-blue-600">
                  <CheckIcon />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
            <p className="text-sm leading-7 text-amber-950">
              <strong>Please note:</strong> Some information
              may need to be retained where required or
              permitted by applicable law, contractual
              obligations, security requirements, or legitimate
              recordkeeping needs.
            </p>
          </div>
        </section>

        {/* Contact / Request */}
        <section
          className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-7 text-center shadow-sm sm:p-10"
          aria-labelledby="delete-request-heading"
        >
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
            <MailIcon />
          </div>

          <h2
            id="delete-request-heading"
            className="text-2xl font-bold text-slate-950 sm:text-3xl"
          >
            Request Your Data Deletion
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
            To request deletion of your personal data, please
            contact our privacy support team using the button below.
          </p>

          <a
            href={mailtoLink}
            className="mt-7 inline-flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 px-7 py-4 text-sm font-semibold text-white shadow-md shadow-blue-600/15 transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto"
          >
            <MailIcon />
            Request Data Deletion
          </a>

          <p className="mt-5 break-all text-sm text-slate-600">
            Or email us directly at{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-semibold text-blue-700 underline underline-offset-4 hover:text-blue-900"
            >
              {CONTACT_EMAIL}
            </a>
          </p>

          <p className="mx-auto mt-5 max-w-lg text-xs leading-6 text-slate-500">
            The button opens your email application with a
            prefilled request. No information is submitted
            automatically through this website.
          </p>
        </section>

        {/* Processing */}
        <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          <h2 className="text-2xl font-bold text-slate-950">
            What Happens After Your Request?
          </h2>

          <div className="mt-5 space-y-4 text-sm leading-8 text-slate-600 sm:text-base">
            <p>
              Our team will review your request and may
              contact you to verify your identity or authority.
            </p>

            <p>
              After verification, we will assess the relevant
              data and process eligible requests in accordance
              with applicable laws and our retention obligations.
            </p>

            <p>
              Where a business customer controls the relevant
              data, we may coordinate with that business or
              direct your request to the appropriate controller.
            </p>

            <p>
              We may contact you if additional information
              is required or to communicate the outcome
              of your request.
            </p>
          </div>
        </section>

        {/* Company Info */}
        <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          <h2 className="text-xl font-bold text-slate-950">
            Contact Information
          </h2>

          <div className="mt-5 space-y-3 text-sm leading-7 text-slate-600">
            <p>
              <strong className="text-slate-900">
                Company:
              </strong>{" "}
              AI WorksForce Intelligence Private Limited
            </p>

            <p>
              <strong className="text-slate-900">
                Email:
              </strong>{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="break-all text-blue-700 hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </p>

            <p>
              <strong className="text-slate-900">
                Website:
              </strong>{" "}
              <a
                href={SITE_URL}
                className="text-blue-700 hover:underline"
              >
                www.aiworksforce.com
              </a>
            </p>

            <p>
              <strong className="text-slate-900">
                Privacy Policy:
              </strong>{" "}
              <Link
                href="/privacy-policy"
                className="text-blue-700 hover:underline"
              >
                View Privacy Policy
              </Link>
            </p>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-7 text-center text-sm text-slate-500 sm:flex-row sm:px-8">
          <p>
            © {new Date().getFullYear()} AI WorksForce
            Intelligence Private Limited.
          </p>

          <div className="flex flex-wrap justify-center gap-5">
            <Link
              href="/"
              className="hover:text-blue-700"
            >
              Home
            </Link>

            <Link
              href="/privacy-policy"
              className="hover:text-blue-700"
            >
              Privacy Policy
            </Link>

            <Link
              href="/data-deletion"
              aria-current="page"
              className="font-medium text-blue-700"
            >
              Data Deletion
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
