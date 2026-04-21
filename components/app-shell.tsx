"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ComponentType, ReactNode, SVGProps } from "react";

import {
  ArchiveIcon,
  CameraIcon,
  CheckSheetIcon,
  HomeIcon,
  LockIcon,
  ReceiptIcon,
  ShieldIcon,
} from "@/components/icons";
import { useInvoiceApp } from "@/components/invoice-app-provider";
import { StatusPill } from "@/components/ui";
import { WorkspaceAccessPanel } from "@/components/workspace-access-panel";

type NavIcon = ComponentType<SVGProps<SVGSVGElement>>;

const navigationItems: Array<{ href: Route; label: string; description: string; icon: NavIcon }> = [
  { href: "/dashboard", label: "Dashboard", description: "Monthly pulse", icon: HomeIcon },
  { href: "/bills", label: "Bills", description: "Active working set", icon: ReceiptIcon },
  { href: "/scan", label: "Scan", description: "Camera and upload", icon: CameraIcon },
  { href: "/review", label: "Review", description: "Verify extraction", icon: CheckSheetIcon },
  { href: "/archive", label: "Archive", description: "Past records", icon: ArchiveIcon },
];

const utilityLinks: Array<{ href: Route; label: string }> = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/login", label: "Secure Access" },
];

const routeLabels: Array<{ match: (pathname: string) => boolean; eyebrow: string; title: string; body: string }> = [
  {
    match: (pathname) => pathname === "/",
    eyebrow: "Public site",
    title: "System design, trust, and workflow overview",
    body: "A search-friendly front door for the product while the actual working routes stay private.",
  },
  {
    match: (pathname) => pathname.startsWith("/dashboard"),
    eyebrow: "Workspace",
    title: "Invoice command view",
    body: "Totals, recent activity, and backlog signals stay legible across desktop and mobile.",
  },
  {
    match: (pathname) => pathname.startsWith("/scan"),
    eyebrow: "Intake",
    title: "Capture and upload",
    body: "Use the camera on mobile or drop a document from desktop without breaking the validation flow.",
  },
  {
    match: (pathname) => pathname.startsWith("/review"),
    eyebrow: "Verification",
    title: "Human review before persistence",
    body: "The extracted fields stay editable so operators can correct edge cases before save.",
  },
  {
    match: (pathname) => pathname.startsWith("/bills"),
    eyebrow: "Operations",
    title: "Open invoice working set",
    body: "Search, filter, and inspect active invoices without exposing browser roles to the database.",
  },
  {
    match: (pathname) => pathname.startsWith("/archive"),
    eyebrow: "History",
    title: "Archived ledger reference",
    body: "Processed records stay available as a read-focused reference surface.",
  },
  {
    match: (pathname) => pathname.startsWith("/about"),
    eyebrow: "Trust",
    title: "Architecture and operating model",
    body: "The product story, technical boundaries, and design decisions in one place.",
  },
  {
    match: (pathname) => pathname.startsWith("/contact"),
    eyebrow: "Support",
    title: "Operational contact surface",
    body: "Clear public contact points for support and security reporting.",
  },
  {
    match: (pathname) => pathname.startsWith("/privacy"),
    eyebrow: "Governance",
    title: "Data handling and retention",
    body: "An indexable description of how the private workflow handles documents and records.",
  },
  {
    match: (pathname) => pathname.startsWith("/login"),
    eyebrow: "Access",
    title: "Secure workspace session",
    body: "A small-footprint access layer for protected database and extraction surfaces.",
  },
];

function getRouteLabel(pathname: string) {
  return routeLabels.find((item) => item.match(pathname)) || routeLabels[0];
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { session, sessionReady, source, workspaceLocked } = useInvoiceApp();
  const routeLabel = getRouteLabel(pathname);
  const dataStatus = source === "database" ? "Private schema live" : "Demo dataset";
  const activeIdentity = session.displayName || session.email || session.username;
  const accessStatus = workspaceLocked
    ? "Secure actions locked"
    : !sessionReady
      ? "Checking access"
    : session.authenticated
      ? `Signed in${activeIdentity ? ` as ${activeIdentity}` : ""}`
      : session.configured
        ? "Access available"
        : "Open workspace";

  return (
    <div className="shell">
      <aside className="shell__sidebar">
        <div className="brand-lockup">
          <div className="brand-lockup__banner">
            <p className="brand-lockup__kicker">Smart Bill Invoice Curator</p>
            <p className="brand-lockup__title">Private invoice operations with a cleaner, calmer surface.</p>
          </div>
          <p className="brand-lockup__body">
            Capture, review, and archive approved invoices while the real persistence boundary stays inside the
            <code> smart_bill_invoice_curator</code> schema.
          </p>
          <div className="brand-lockup__scale" aria-hidden="true" />
        </div>

        <section className="sidebar-status">
          <div className="sidebar-status__row">
            <p className="section-card__eyebrow">Data posture</p>
            <StatusPill status={dataStatus} subtle />
          </div>
          <div className="sidebar-status__row">
            <p className="section-card__eyebrow">Session</p>
            <StatusPill status={accessStatus} subtle />
          </div>
        </section>

        <nav className="sidebar-nav" aria-label="Primary">
          {navigationItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "sidebar-nav__item sidebar-nav__item--active" : "sidebar-nav__item"}
              >
                <span className="sidebar-nav__icon" aria-hidden="true">
                  <Icon />
                </span>
                <span className="sidebar-nav__content">
                  <span className="sidebar-nav__label">{item.label}</span>
                  <span className="sidebar-nav__meta">{item.description}</span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-cta">
          <div className="sidebar-cta__head">
            <ShieldIcon className="sidebar-cta__glyph" />
            <p className="sidebar-cta__eyebrow">Operations note</p>
          </div>
          <p className="sidebar-cta__copy">
            Search engines index only the public trust pages. Intake, review, and archive routes stay out of crawler scope and sit
            behind app-level controls when secure services are enabled.
          </p>
          <div className="cluster">
            <Link href="/scan" className="button button--primary">
              New capture
            </Link>
            <Link href="/login" className="button button--ghost">
              Secure access
            </Link>
          </div>
        </div>

        <WorkspaceAccessPanel compact />

        <div className="sidebar-links" aria-label="Secondary">
          {utilityLinks.map((item) => (
            <Link key={item.href} href={item.href} className="sidebar-links__item">
              {item.label}
            </Link>
          ))}
        </div>
      </aside>

      <div className="shell__content">
        <header className="topbar">
          <div className="topbar__intro">
            <p className="topbar__eyebrow">{routeLabel.eyebrow}</p>
            <p className="topbar__title">{routeLabel.title}</p>
            <p className="topbar__body">{routeLabel.body}</p>
          </div>
          <div className="topbar__cluster">
            <StatusPill status={dataStatus} subtle />
            <StatusPill status={accessStatus} subtle />
            <Link href="/login" className="button button--quiet">
              <LockIcon className="button__icon" />
              <span>Workspace access</span>
            </Link>
          </div>
        </header>

        <main id="main-content" className="shell__main">
          {children}
        </main>

        <footer className="content-footer">
          <p className="content-footer__copy">
            Secure invoice intake and review workspace for small finance teams. Public information stays indexable. Protected operational routes stay private.
          </p>
          <div className="content-footer__links" aria-label="Footer">
            {utilityLinks.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
        </footer>

        <nav className="mobile-nav" aria-label="Mobile primary">
          {navigationItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "mobile-nav__item mobile-nav__item--active" : "mobile-nav__item"}
              >
                <span className="mobile-nav__icon" aria-hidden="true">
                  <Icon />
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
