import fs from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"
import { CoverArt } from "@/components/cover"
import { site } from "@/data/site"
import type { Article } from "./articles"

export const previewSize = { width: 1200, height: 630 }

/** The picture shown when a page is shared on X, LinkedIn, Slack and so on. */
export async function preview(title: string, line?: string) {
  const font = (name: string) => fs.readFile(path.join(process.cwd(), "app/fonts", name))
  const [bold, regular] = await Promise.all([font("inter-600.woff"), font("inter-400.woff")])
  const size = title.length > 60 ? 68 : title.length > 30 ? 82 : 104
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "76px 80px 68px", background: "#fff", color: "#1d1d1f", fontFamily: "Inter" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.05, letterSpacing: "-0.045em" }}>{title}</div>
          {line && <div style={{ marginTop: 28, fontSize: 34, lineHeight: 1.36, letterSpacing: "-0.02em", color: "#6b6b70", maxWidth: 940 }}>{line}</div>}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, letterSpacing: "-0.02em" }}>
          <span style={{ fontWeight: 600 }}>{site.name}</span>
          <span style={{ color: "#6b6b70" }}>{site.url.replace("https://", "")}</span>
        </div>
      </div>
    ),
    { ...previewSize, fonts: [{ name: "Inter", data: bold, weight: 600 }, { name: "Inter", data: regular, weight: 400 }] },
  )
}

/** The same, for an article: its cover, laid open. */
export async function coverPreview(article: Article) {
  const font = (name: string) => fs.readFile(path.join(process.cwd(), "app/fonts", name))
  const [bold, regular] = await Promise.all([font("cover.woff"), font("inter-400.woff")])
  const { cover, title, minutes } = article
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: cover.ground, color: cover.light, fontFamily: "Inter" }}>
        <div style={{ width: 640, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "60px 0 56px 68px" }}>
          <div style={{ fontFamily: "Cover", fontSize: title.length > 62 ? 70 : 82, lineHeight: 1.02, letterSpacing: "-0.012em" }}>{title}</div>
          <div style={{ display: "flex", fontSize: 27, letterSpacing: "-0.02em" }}>{`${site.name}, ${minutes} min read`}</div>
        </div>
        <div style={{ width: 560, height: 630, display: "flex", overflow: "hidden" }}><CoverArt cover={cover} width={630} /></div>
      </div>
    ),
    { ...previewSize, fonts: [{ name: "Cover", data: bold, weight: 700 }, { name: "Inter", data: regular, weight: 400 }] },
  )
}
