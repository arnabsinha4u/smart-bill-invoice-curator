import { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div>
        <p className="page-header__eyebrow">{eyebrow}</p>
        <h1 className="page-header__title">{title}</h1>
        <p className="page-header__description">{description}</p>
      </div>
      {actions ? <div className="page-header__actions">{actions}</div> : null}
    </header>
  );
}

export function SectionCard({
  title,
  eyebrow,
  children,
  action,
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="section-card">
      <div className="section-card__header">
        <div>
          {eyebrow ? <p className="section-card__eyebrow">{eyebrow}</p> : null}
          <h2 className="section-card__title">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function MetricCard({
  label,
  value,
  detail,
  accent,
}: {
  label: string;
  value: string;
  detail: string;
  accent?: "emerald" | "ink";
}) {
  return (
    <article className={accent === "emerald" ? "metric-card metric-card--emerald" : "metric-card"}>
      <p className="metric-card__label">{label}</p>
      <p className="metric-card__value">{value}</p>
      <p className="metric-card__detail">{detail}</p>
    </article>
  );
}

export function StatusPill({
  status,
  subtle,
}: {
  status: string;
  subtle?: boolean;
}) {
  const normalized = status.toLowerCase();
  const modifier = normalized.includes("locked") || normalized.includes("error") || normalized.includes("flag")
    ? "status-pill--flagged"
    : normalized.includes("draft") || normalized.includes("demo")
      ? "status-pill--draft"
      : normalized.includes("pending") || normalized.includes("saving") || normalized.includes("review")
        ? "status-pill--pending"
        : "status-pill--verified";

  return (
    <span className={subtle ? `status-pill ${modifier} status-pill--subtle` : `status-pill ${modifier}`}>
      {status}
    </span>
  );
}
