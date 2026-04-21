"use client";

import Link from "next/link";

import { useInvoiceApp } from "@/components/invoice-app-provider";
import { WorkspaceAccessPanel } from "@/components/workspace-access-panel";

export default function LoginPage() {
  const { session, sessionReady } = useInvoiceApp();
  const auth0Mode = sessionReady ? session.provider === "auth0" : false;

  return (
    <div className="page-stack">
      <header className="page-header page-header--stacked">
        <div>
          <p className="page-header__eyebrow">Secure access</p>
          <h1 className="page-header__title">Unlock the protected workspace when live services are enabled.</h1>
          <p className="page-header__description">
            {auth0Mode
              ? "Database-backed invoice data and live Groq extraction stay on server boundaries. This page redirects authorized operators through Auth0 Universal Login before protected routes unlock."
              : "Database-backed invoice data and live Groq extraction stay on server boundaries. This page issues the short-lived session cookie that unlocks those routes for authorized operators."}
          </p>
          <p className="soft-note">
            Published by the Smart Bill Invoice Curator operations team. Updated <time dateTime="2026-04-20">April 20, 2026</time>.
          </p>
        </div>
      </header>

      <div className="split-grid split-grid--balanced">
        <WorkspaceAccessPanel />

        <section className="section-card">
          <div className="section-card__header">
            <div>
              <p className="section-card__eyebrow">What this protects</p>
              <h2 className="section-card__title">Operational boundaries</h2>
            </div>
          </div>
          <div className="page-stack">
            <ul className="tips-list">
              <li>The browser never receives direct credentials to the private database schema.</li>
              <li>Live extraction requests are same-origin, rate-limited, and validated before they reach Groq.</li>
              <li>Operational routes are intentionally disallowed in robots.txt so only public trust pages get indexed.</li>
            </ul>
            {auth0Mode ? (
              <>
                <p className="soft-note">
                  Auth0 now provides the primary login experience for protected workspace access. The app keeps the same server-only
                  database and extraction boundaries while delegating operator authentication to the identity provider.
                </p>
                <p className="soft-note">
                  The local shared-secret login remains available only as a development fallback. Production deployments should keep Auth0
                  as the active mode and remove the legacy secrets from deployed environments.
                </p>
              </>
            ) : (
              <>
                <p className="soft-note">
                  This is an app-level control for a single protected workspace, not a full enterprise identity layer. If you need per-user
                  authorization, audit trails, or SSO, the next step is integrating a real identity provider above the same private-schema
                  architecture.
                </p>
                <p className="soft-note">
                  Session cookies are intentionally short-lived and same-site so the login surface stays simple. The control is designed to
                  protect a small operations workspace, not to replace a mature IAM platform.
                </p>
              </>
            )}
            <p className="soft-note">
              The protected APIs keep the same request validation, rate limits, and same-origin checks regardless of whether Auth0 or the
              legacy local mode is active.
            </p>
            <div className="cluster">
              <Link href="/dashboard" className="button button--ghost">
                Open dashboard
              </Link>
              <Link href="/privacy" className="button button--quiet">
                Review privacy posture
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
