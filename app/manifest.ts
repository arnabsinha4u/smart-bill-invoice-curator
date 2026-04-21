import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Smart Bill Invoice Curator",
    short_name: "Bill Curator",
    description:
      "Secure invoice intake, review, and archive workflows for finance operations teams.",
    start_url: "/",
    display: "standalone",
    background_color: "#f3eee4",
    theme_color: "#1f221d",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
