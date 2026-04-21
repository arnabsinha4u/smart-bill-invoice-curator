const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const shortDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function normalizeDateOnly(value: unknown) {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim();

  if (!normalized) {
    return undefined;
  }

  if (DATE_ONLY_PATTERN.test(normalized) && !Number.isNaN(Date.parse(`${normalized}T00:00:00.000Z`))) {
    return normalized;
  }

  const parsed = Date.parse(normalized);

  if (Number.isNaN(parsed)) {
    return undefined;
  }

  return new Date(parsed).toISOString().slice(0, 10);
}

export function normalizeIsoDateTime(value: unknown) {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim();

  if (!normalized) {
    return undefined;
  }

  const parsed = Date.parse(normalized);

  if (Number.isNaN(parsed)) {
    return undefined;
  }

  return new Date(parsed).toISOString();
}

export function formatDateOnly(value: unknown, fallback = "Unknown date") {
  const normalized = normalizeDateOnly(value);

  if (!normalized) {
    return fallback;
  }

  return shortDateFormatter.format(new Date(`${normalized}T00:00:00.000Z`));
}
