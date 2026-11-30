import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getPost } from "@/lib/queries";
import { decodeParam } from "@/lib/utils";

export const alt = "غلاف المقال";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// صورة المشاركة بالعربي: الخط لازم يتحمّل يدويًا (الخط الافتراضي مفيهوش عربي)
export default async function OgImage({ params }) {
  const slug = decodeParam((await params).slug);
  const post = await getPost(slug);
  const font = await readFile(path.join(process.cwd(), "src/assets/NotoSansArabic-Bold.ttf"));

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "flex-end", textAlign: "right", justifyContent: "space-between", padding: 72, background: "#0f766e", color: "white", direction: "rtl", fontFamily: "Noto" }}>
        <div style={{ fontSize: 40, opacity: 0.9 }}>حكاياتنا</div>
        <div style={{ fontSize: 76, lineHeight: 1.35, display: "flex" }}>{post?.title ?? "حكاياتنا"}</div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", fontSize: 36, opacity: 0.9 }}>
          <div style={{ display: "flex" }}>{post?.author.name}</div>
          <div style={{ display: "flex" }}>{post ? `وقت القراءة ${post.reading_minutes} دقيقة` : ""}</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Noto", data: font, weight: 700, style: "normal" }] },
  );
}
