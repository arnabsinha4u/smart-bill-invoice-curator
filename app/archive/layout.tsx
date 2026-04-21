import type { ReactNode } from "react";

import { buildPageMetadata } from "@/lib/site";

export const metadata = buildPageMetadata({
  title: "Invoice Archive | Smart Bill Invoice Curator",
  description:
    "Search archived invoices, export compliant CSV snapshots, and keep historical billing records organized for audit follow-up.",
  path: "/archive",
});

export default function ArchiveLayout({ children }: { children: ReactNode }) {
  return children;
}
