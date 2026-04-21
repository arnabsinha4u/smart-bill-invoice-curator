import type { Metadata } from "next";
import Link from "next/link";

import { SectionCard } from "@/components/ui";
import { buildPageMetadata } from "@/lib/site";

const baseMetadata = buildPageMetadata({
  title: "Contact | Smart Bill Invoice Curator",
  description:
    "Contact information for operations, deployment questions, and security-related inquiries for Smart Bill Invoice Curator deployments.",
  path: "/contact",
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

export default function ContactPage() {
  return (
    <div className="page-stack">
      <header className="page-header page-header--stacked">
        <div>
          <p className="page-header__eyebrow">Contact</p>
          <h1 className="page-header__title">Support, deployment, and security questions.</h1>
          <p className="page-header__description">
            Use this page as the public operating contact surface for the app. Replace the placeholders below before production launch so
            auditors, operators, and customers know where to route questions.
          </p>
          <p className="soft-note">
            Published by the Smart Bill Invoice Curator operations team. Updated <time dateTime="2026-04-20">April 20, 2026</time>.
          </p>
        </div>
      </header>

      <div className="split-grid">
        <SectionCard title="Operations contact" eyebrow="Primary">
          <div className="page-stack">
            <p className="soft-note">Email: operations@example.com</p>
            <p className="soft-note">Hours: Monday to Friday, 09:00-17:00 CET</p>
            <p className="soft-note">Response target: one business day for billing and configuration questions.</p>
          </div>
        </SectionCard>

        <SectionCard title="Security contact" eyebrow="Responsible disclosure">
          <div className="page-stack">
            <p className="soft-note">Email: security@example.com</p>
            <p className="soft-note">Use this address for vulnerability reports, suspicious activity, or access-control concerns.</p>
            <p className="soft-note">Include affected URL, reproduction steps, and any screenshots that clarify the issue.</p>
            <p className="soft-note">
              In a production deployment, this mailbox should be monitored by the team that can actually rotate secrets, revoke access,
              and patch the live environment.
            </p>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Before you go live" eyebrow="Checklist">
        <div className="page-stack">
          <ul className="tips-list">
            <li>Replace the placeholder email addresses with monitored inboxes.</li>
            <li>Add your company or team name to the footer and metadata if this is customer-facing.</li>
            <li>Publish the final privacy and retention details that match your deployment.</li>
          </ul>
          <p className="soft-note">
            Enterprise-facing products are usually judged as much by their contact and escalation posture as by their UI polish. A clear
            public support surface reduces audit friction, improves trust, and gives security researchers a responsible disclosure path.
          </p>
          <p className="soft-note">
            That is why this repo keeps a public contact surface separate from the invoice workspace itself: discoverability and
            operational trust belong on the public web, while sensitive billing actions stay on private routes.
          </p>
          <div className="cluster">
            <Link href="/privacy" className="button button--ghost">
              Review privacy
            </Link>
            <Link href="/about" className="button button--quiet">
              Read architecture
            </Link>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
