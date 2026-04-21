import type { ReactNode } from "react";

import { buildPageMetadata } from "@/lib/site";

export const metadata = buildPageMetadata({
  title: "Dashboard | Smart Bill Invoice Curator",
  description:
    "Monitor invoice volume, pending review debt, VAT totals, and recent operational activity from one fast dashboard.",
  path: "/dashboard",
});

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return children;
}
