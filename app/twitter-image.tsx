import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function TwitterImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "linear-gradient(135deg, #f5efe6 0%, #fdf8f2 52%, #eedfd1 100%)",
          color: "#1f1814",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "14px",
            alignItems: "center",
            fontSize: 22,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
          }}
        >
          <span>Smart Bill Invoice Curator</span>
        </div>
        <div style={{ display: "grid", gap: "24px", maxWidth: "920px" }}>
          <div style={{ fontSize: 84, lineHeight: 1, fontWeight: 800 }}>
            Secure invoice intake with a private operational core.
          </div>
          <div style={{ fontSize: 30, lineHeight: 1.35, color: "#5f5348" }}>
            Review-first UI, same-origin API protections, and direct writes into the private smart_bill_invoice_curator schema.
          </div>
        </div>
        <div style={{ display: "flex", gap: "18px", fontSize: 24 }}>
          <span style={{ padding: "12px 18px", borderRadius: 999, background: "#da5a39", color: "#fff8f4" }}>Review first</span>
          <span style={{ padding: "12px 18px", borderRadius: 999, border: "2px solid #1f1814" }}>Server-only persistence</span>
        </div>
      </div>
    ),
    size
  );
}
