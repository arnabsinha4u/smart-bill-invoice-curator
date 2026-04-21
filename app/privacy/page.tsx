import type { Metadata } from "next";

import { SectionCard } from "@/components/ui";
import { buildPageMetadata } from "@/lib/site";

const baseMetadata = buildPageMetadata({
  title: "Privacy | Smart Bill Invoice Curator",
  description:
    "Summary of document handling, session security, retention expectations, and deployment responsibilities for Smart Bill Invoice Curator deployments.",
  path: "/privacy",
});

export const metadata: Metadata = {
  ...baseMetadata,
  authors: [{ name: "Smart Bill Invoice Curator operations team" }],
  openGraph: {
    ...(baseMetadata.openGraph || {}),
    type: "article",
    publishedTime: "2026-04-20T00:00:00.000Z",
    modifiedTime: "2026-04-20T00:00:00.000Z",
  },
  other: {
    "article:published_time": "2026-04-20T00:00:00.000Z",
    "article:modified_time": "2026-04-20T00:00:00.000Z",
  },
};

export default function PrivacyPage() {
  return (
    <div className="page-stack">
      <header className="page-header page-header--stacked">
        <div>
          <p className="page-header__eyebrow">Privacy</p>
          <h1 className="page-header__title">How the app handles documents, sessions, and stored invoice records.</h1>
          <p className="page-header__description">
            This page is a deployment-oriented privacy summary. Replace or extend it with your organization’s final legal language before
            processing production data.
          </p>
          <p className="soft-note">
            Published by the Smart Bill Invoice Curator operations team. Updated <time dateTime="2026-04-20">April 20, 2026</time>.
          </p>
        </div>
      </header>

      <div className="split-grid">
        <SectionCard title="Document processing" eyebrow="Extraction">
          <ul className="tips-list">
            <li>Uploaded files are processed to extract structured invoice data for review.</li>
            <li>Preview images are used client-side during the review flow and are not persisted to the database.</li>
            <li>Live extraction requests are sent only from the server route after validation and access checks.</li>
          </ul>
        </SectionCard>

        <SectionCard title="Stored records" eyebrow="Database">
          <ul className="tips-list">
            <li>Approved invoice data is stored in the private `smart_bill_invoice_curator` schema.</li>
            <li>Browser roles do not get direct privileges on those base tables.</li>
            <li>Retention and deletion policies depend on the Postgres deployment you connect through `DATABASE_URL`.</li>
          </ul>
        </SectionCard>
      </div>

      <div className="split-grid">
        <SectionCard title="Session handling" eyebrow="Access control">
          <ul className="tips-list">
            <li>Workspace access uses Auth0 Universal Login in Auth0 mode, with the legacy shared-secret cookie flow kept only for local fallback.</li>
            <li>Protected API routes still enforce same-origin checks, request validation, and rate limits after authentication.</li>
            <li>Keep `AUTH0_SECRET` strong, rotate tenant credentials when needed, and remove legacy `APP_*` secrets from production.</li>
          </ul>
        </SectionCard>

        <SectionCard title="Your responsibilities" eyebrow="Deployment">
          <div className="page-stack">
            <ul className="tips-list">
              <li>Publish your real contact details and lawful basis for processing before production use.</li>
              <li>Decide how long invoice records and logs should be retained in your environment.</li>
              <li>Review third-party processing terms for Groq and any Postgres host you choose.</li>
            </ul>
            <p className="soft-note">
              This repository provides the technical privacy posture, but the final legal position depends on your deployment, retention
              policy, and vendor agreements. Treat this page as the baseline technical disclosure, then extend it to match your actual
              operating environment.
            </p>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
