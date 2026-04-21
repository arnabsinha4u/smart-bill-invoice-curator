import type { Metadata } from "next";
import type { ReactNode } from "react";

import { buildPageMetadata } from "@/lib/site";

const baseMetadata = buildPageMetadata({
  title: "Access | Smart Bill Invoice Curator",
  description:
    "Sign in to unlock the private invoice workspace, live extraction, and secure database-backed operations when protected services are enabled.",
  path: "/login",
});

export const metadata: Metadata = {
  ...baseMetadata,
  authors: [{ name: "Smart Bill Invoice Curator operations team" }],
  openGraph: {
    ...(baseMetadata.openGraph || {}),
    type: "article",
    publishedTime: "2026-04-20T00:00:00.000Z",
    modifiedTime: "2026-04-20T00:00:00.000Z",
  },
  other: {
    "article:published_time": "2026-04-20T00:00:00.000Z",
    "article:modified_time": "2026-04-20T00:00:00.000Z",
  },
};

export default function LoginLayout({ children }: { children: ReactNode }) {
  return children;
}
