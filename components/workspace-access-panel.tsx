"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";

import { useInvoiceApp } from "@/components/invoice-app-provider";
import { StatusPill } from "@/components/ui";

export function WorkspaceAccessPanel({
  compact = false,
}: {
  compact?: boolean;
}) {
  const pathname = usePathname();
  const { session, sessionReady, signIn, signOut } = useInvoiceApp();
  const [username, setUsername] = useState(session.username || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const databaseProtected = session.protection.database;
  const extractionProtected = session.protection.extraction;
  const secureSurfaces = [
    databaseProtected ? "private database" : null,
    extractionProtected ? "live extraction" : null,
  ].filter(Boolean) as string[];
  const surfaceSummary = secureSurfaces.length > 0 ? secureSurfaces.join(" and ") : "demo mode";
  const actionHref = pathname === "/login" ? "/dashboard" : "/login";
  const auth0Mode = session.provider === "auth0";
  const activeIdentity = session.displayName || session.email || session.username || "Authorized operator";

  const handleSignIn = () => {
    setError(null);
    startTransition(() => {
      void signIn({ username, password })
        .then((nextSession) => {
          setUsername(nextSession.username || username);
          setPassword("");
        })
        .catch((issue) => {
          setError(issue instanceof Error ? issue.message : "Sign-in failed.");
        });
    });
  };

  const handleSignOut = () => {
    setError(null);
    startTransition(() => {
      void signOut().catch((issue) => {
        setError(issue instanceof Error ? issue.message : "Sign-out failed.");
      });
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleSignIn();
  };

  if (!sessionReady) {
    return (
      <section className={compact ? "access-panel access-panel--compact" : "access-panel"}>
        <div className="stacked-header">
          <div>
            <p className="section-card__eyebrow">Workspace access</p>
            <h2>{compact ? "Checking access posture" : "Resolving active authentication mode"}</h2>
          </div>
          <StatusPill status="Loading" subtle />
        </div>
        <p className="soft-note">
          The workspace is loading its access controls and protected-service posture.
        </p>
      </section>
    );
  }

  if (!session.configured) {
    return (
      <section className={compact ? "access-panel access-panel--compact" : "access-panel"}>
        <div className="stacked-header">
          <div>
            <p className="section-card__eyebrow">Workspace access</p>
            <h2>{databaseProtected || extractionProtected ? "Configuration required" : "Open demo workspace"}</h2>
          </div>
          <StatusPill
            status={databaseProtected || extractionProtected ? "Security setup incomplete" : "Auth optional"}
            subtle
          />
        </div>
        <p className="soft-note">
          {databaseProtected || extractionProtected
            ? auth0Mode
              ? "Protected features are enabled, but AUTH0_SECRET, APP_BASE_URL, AUTH0_DOMAIN, AUTH0_CLIENT_ID, and AUTH0_CLIENT_SECRET are still missing."
              : "Protected features are enabled, but APP_USERNAME, APP_PASSWORD_HASH, and a 32+ character APP_SESSION_SECRET are still missing."
            : "Application-level sign-in is optional until you enable live extraction or the private database connection."}
        </p>
        {!compact ? (
          <p className="soft-note">
            {auth0Mode ? (
              <>Configure Auth0 for this origin and add the tenant credentials to <code>.env.local</code>.</>
            ) : (
              <>
                Generate a password hash with <code>node scripts/generate-password-hash.mjs &lt;password&gt;</code> and add the credentials to
                <code> .env.local</code>.
              </>
            )}
          </p>
        ) : null}
      </section>
    );
  }

  if (session.authenticated) {
    return (
      <section className={compact ? "access-panel access-panel--compact" : "access-panel"}>
        <div className="stacked-header">
          <div>
            <p className="section-card__eyebrow">Workspace access</p>
            <h2>{compact ? "Secure workspace active" : "Signed in to secure operations"}</h2>
          </div>
          <StatusPill status="Session active" subtle />
        </div>
        <p className="soft-note">
          {activeIdentity} can use {surfaceSummary}.
        </p>
        <div className="cluster">
          {auth0Mode ? (
            <a href="/auth/logout" className="button button--ghost">
              Sign out
            </a>
          ) : (
            <button type="button" className="button button--ghost" onClick={handleSignOut} disabled={isPending}>
              {isPending ? "Signing out..." : "Sign out"}
            </button>
          )}
          <Link href={actionHref} className="button button--quiet">
            {pathname === "/login" ? "Go to dashboard" : "Open access page"}
          </Link>
        </div>
        {error ? <p className="soft-note soft-note--danger">{error}</p> : null}
      </section>
    );
  }

  return (
    <section className={compact ? "access-panel access-panel--compact" : "access-panel"}>
      <div className="stacked-header">
        <div>
          <p className="section-card__eyebrow">Workspace access</p>
          <h2>{compact ? "Unlock secure actions" : "Sign in to private invoice operations"}</h2>
        </div>
        <StatusPill status="Protected" subtle />
      </div>
      <p className="soft-note">
        {auth0Mode
          ? `Continue with Auth0 to use ${surfaceSummary}.`
          : `Sign in to use ${surfaceSummary}. Session cookies stay same-site, HTTP-only, and expire after 12 hours.`}
      </p>
      {auth0Mode ? (
        <div className="cluster">
          <a href="/auth/login" className="button button--primary">
            Continue with Auth0
          </a>
          <Link href={actionHref} className="button button--quiet">
            {pathname === "/login" ? "Back to dashboard" : "Open access page"}
          </Link>
        </div>
      ) : (
        <form className="page-stack" onSubmit={handleSubmit}>
          <div className="field-grid field-grid--single">
            <div className="field">
              <label htmlFor={compact ? "workspace-username-compact" : "workspace-username"}>Username</label>
              <input
                id={compact ? "workspace-username-compact" : "workspace-username"}
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor={compact ? "workspace-password-compact" : "workspace-password"}>Password</label>
              <input
                id={compact ? "workspace-password-compact" : "workspace-password"}
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
          </div>
          <div className="cluster">
            <button type="submit" className="button button--primary" disabled={isPending}>
              {isPending ? "Signing in..." : "Unlock workspace"}
            </button>
            <Link href={actionHref} className="button button--quiet">
              {pathname === "/login" ? "Back to dashboard" : "Open access page"}
            </Link>
          </div>
        </form>
      )}
      {error ? <p className="soft-note soft-note--danger">{error}</p> : null}
    </section>
  );
}
