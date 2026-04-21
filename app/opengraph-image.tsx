import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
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
          background: "linear-gradient(135deg, #f3eee4 0%, #f7f4ee 55%, #e8dfd2 100%)",
          color: "#1f221d",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "12px",
            alignItems: "center",
            fontSize: 22,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
          }}
        >
          <span>Smart Bill</span>
          <span style={{ color: "#ae563d" }}>Invoice Curator</span>
        </div>
        <div style={{ display: "grid", gap: "24px", maxWidth: "900px" }}>
          <div style={{ fontSize: 82, lineHeight: 1, fontWeight: 800 }}>
            Secure invoice review with calm operational design.
          </div>
          <div style={{ fontSize: 30, lineHeight: 1.35, color: "#544f47" }}>
            Private-schema persistence, human-reviewed extraction, and archive-ready workflows for finance teams.
          </div>
        </div>
        <div style={{ display: "flex", gap: "18px", fontSize: 24 }}>
          <span style={{ padding: "12px 18px", borderRadius: 999, background: "#1f221d", color: "#f7f4ee" }}>Review-first</span>
          <span style={{ padding: "12px 18px", borderRadius: 999, border: "2px solid #1f221d" }}>Private DB schema</span>
        </div>
      </div>
    ),
    size
  );
}
