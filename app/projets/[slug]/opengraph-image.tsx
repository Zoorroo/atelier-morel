import { ImageResponse } from "next/og";
import { getProject } from "@/lib/content";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProject(slug);
  const title = project?.title ?? "Projet";
  const meta = project ? `${project.location} · ${project.year}` : "Atelier Morel";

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
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 68, lineHeight: 1.05, letterSpacing: -1 }}>{title}</div>
          <div style={{ fontSize: 24, color: "#6d6a63" }}>{meta}</div>
        </div>
        <div style={{ fontSize: 18, letterSpacing: 3, color: "#6d6a63" }}>ATELIER D’ARCHITECTURE · ANNECY</div>
      </div>
    ),
    size,
  );
}
