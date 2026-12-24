// Turns the layout of an article into a small drawing of it.

export type Block = {
  kind: "text" | "list" | "h2" | "h3" | "code" | "diagram" | "table" | "live"
  /** Position from the top of the article, in pixels. */
  top: number
  height: number
  /** How much of its last line is filled, 0 to 1. Headings use it for their length. */
  last: number
}
export type Skeleton = { lines: string; heads: string; subheads: string; boxes: string; outlines: string; live: string }

const PITCH = 4.2
const n = (v: number) => Math.round(v * 10) / 10
const bar = (x: number, y: number, w: number) => `M${n(x)} ${n(y)}h${n(Math.max(1, w))}`
const rect = (x: number, y: number, w: number, h: number, r: number) => {
  const c = Math.min(r, h / 2, w / 2)
  return `M${n(x + c)} ${n(y)}h${n(w - 2 * c)}a${n(c)} ${n(c)} 0 0 1 ${n(c)} ${n(c)}v${n(h - 2 * c)}a${n(c)} ${n(c)} 0 0 1 ${n(-c)} ${n(c)}h${n(2 * c - w)}a${n(c)} ${n(c)} 0 0 1 ${n(-c)} ${n(-c)}v${n(2 * c - h)}a${n(c)} ${n(c)} 0 0 1 ${n(c)} ${n(-c)}z`
}

export function drawSkeleton(blocks: Block[], width: number, height: number, full: number): Skeleton {
  const k = height / Math.max(1, full)
  const out: Skeleton = { lines: "", heads: "", subheads: "", boxes: "", outlines: "", live: "" }
  for (const b of blocks) {
    const y = b.top * k
    const h = Math.max(2, b.height * k)
    if (b.kind === "h2") out.heads += bar(0, y + h / 2, width * Math.min(1, 0.3 + b.last * 0.7))
    else if (b.kind === "h3") out.subheads += bar(0, y + h / 2, width * Math.min(0.85, 0.25 + b.last * 0.6))
    else if (b.kind === "text" || b.kind === "list") {
      const count = Math.max(1, Math.round(h / PITCH))
      const inset = b.kind === "list" ? 7 : 0
      for (let i = 0; i < count; i++) {
        const at = y + (h * (i + 0.5)) / count
        const w = (width - inset) * (i === count - 1 ? Math.max(0.2, b.last) : 1 - ((i * 37 + Math.round(b.top)) % 9) / 100)
        if (inset && i === 0) out.lines += bar(0, at, 2)
        out.lines += bar(inset, at, w)
      }
    } else if (b.kind === "live") out.live += rect(0, y, width, h, 4)
    else {
      out.outlines += rect(0.6, y + 0.6, width - 1.2, Math.max(1, h - 1.2), 3)
      if (b.kind === "code") {
        const count = Math.floor((h - 5) / PITCH)
        for (let i = 0; i < count; i++) {
          const step = (i * 7 + Math.round(b.top)) % 4
          out.lines += bar(6 + (i && i < count - 1 ? 6 : 0) + (step === 2 ? 5 : 0), y + 5 + i * PITCH, width * (0.24 + step * 0.12))
        }
      } else if (b.kind === "table") {
        for (let i = 1; i * 6 < h - 2; i++) out.lines += bar(5, y + i * 6, width * 0.26) + bar(width * 0.42, y + i * 6, width * 0.18) + bar(width * 0.72, y + i * 6, width * 0.2)
      } else if (h > 16) {
        const s = Math.min(9, h / 4)
        out.boxes += rect(width / 2 - 13, y + h * 0.14, 26, s, 2) + rect(width * 0.16, y + h * 0.62, 22, s, 2) + rect(width * 0.84 - 22, y + h * 0.62, 22, s, 2)
      }
    }
  }
  return out
}

const plain = (el: Element) => el.textContent ?? ""

/** Reads the blocks of an article off the page. */
export function readBlocks(article: HTMLElement): Block[] {
  const from = article.getBoundingClientRect().top
  const blocks: Block[] = []
  const add = (kind: Block["kind"], el: Element) => {
    const box = el.getBoundingClientRect()
    if (box.height < 2) return
    const text = plain(el)
    const perLine = 78
    const last = kind === "h2" || kind === "h3" ? Math.min(1, text.length / 52) : ((text.length % perLine) + 1) / perLine
    blocks.push({ kind, top: box.top - from, height: box.height, last })
  }
  for (const el of article.children) {
    const tag = el.tagName
    if (tag === "H2") add("h2", el)
    else if (tag === "H3" || tag === "H4") add("h3", el)
    else if (tag === "UL" || tag === "OL") for (const li of el.children) add("list", li)
    else if (el.matches("[data-exhibit]")) add("live", el)
    else if (el.matches(".diagram")) add("diagram", el)
    else if (el.matches(".scroller")) add("table", el)
    else if (el.matches("figure, pre")) add("code", el)
    else if (tag === "P" || tag === "BLOCKQUOTE") add("text", el)
  }
  return blocks
}
