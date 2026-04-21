import type { ReactNode } from "react";

import { buildPageMetadata } from "@/lib/site";

export const metadata = buildPageMetadata({
  title: "Active Bills | Smart Bill Invoice Curator",
  description:
    "Filter active bills, inspect line-item breakdowns, and track due-soon records before they move into the archive.",
  path: "/bills",
});

export default function BillsLayout({ children }: { children: ReactNode }) {
  return children;
}
