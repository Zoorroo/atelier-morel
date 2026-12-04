import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#f3f0ea",
          color: "#1d1d1b",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
        }}
      >
        <div style={{ fontSize: 28 }}>Morel</div>
        <div style={{ fontSize: 68, lineHeight: 1.05, maxWidth: 900, letterSpacing: -1 }}>
          Des maisons qui tiennent au paysage.
        </div>
        <div style={{ fontSize: 18, letterSpacing: 3, color: "#6d6a63" }}>ATELIER D’ARCHITECTURE · ANNECY</div>
      </div>
    ),
    size,
  );
}
