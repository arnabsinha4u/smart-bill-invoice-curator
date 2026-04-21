import type { ReactNode } from "react";

import { buildPageMetadata } from "@/lib/site";

export const metadata = buildPageMetadata({
  title: "Scan Bills | Smart Bill Invoice Curator",
  description:
    "Capture invoices from camera or file upload, run secure extraction, and hand them directly into human review.",
  path: "/scan",
});

export default function ScanLayout({ children }: { children: ReactNode }) {
  return children;
}
