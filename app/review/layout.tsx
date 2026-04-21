import type { ReactNode } from "react";

import { buildPageMetadata } from "@/lib/site";

export const metadata = buildPageMetadata({
  title: "Review Extraction | Smart Bill Invoice Curator",
  description:
    "Validate extracted invoice fields, adjust VAT and line items, and confirm archive-ready billing data with confidence.",
  path: "/review",
});

export default function ReviewLayout({ children }: { children: ReactNode }) {
  return children;
}
