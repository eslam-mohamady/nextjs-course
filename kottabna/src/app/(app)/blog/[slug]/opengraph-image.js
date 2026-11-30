import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getPost } from "@/lib/api";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  const font = await readFile(join(process.cwd(), "src/assets/Cairo-Bold.ttf"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#0f766e",
          color: "white",
          padding: 80,
          fontFamily: "Cairo",
        }}
      >
        <div style={{ fontSize: 64 }}>{post?.title ?? "كتّابنا"}</div>
        <div style={{ fontSize: 36, marginTop: 24 }}>كتّابنا</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Cairo", data: font, weight: 700 }] },
  );
}
