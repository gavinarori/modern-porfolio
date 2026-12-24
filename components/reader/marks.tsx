"use client"

import { useCallback, useEffect, useRef, useState, type RefObject } from "react"
import { addMark, parseMarks, removeMarks, touches, type Mark } from "@/lib/marks"
import styles from "./marks.module.css"

/** Where a point in the page falls, counted in characters from the start of its block. */
function offset(block: Node, node: Node, at: number) {
  const r = document.createRange()
  r.setStart(block, 0)
  r.setEnd(node, at)
  return r.toString().length
}

function rangeFor(block: Node, { from, to }: Mark) {
  const walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  let seen = 0
  let open = false
  for (let n = walk.nextNode() as Text | null; n; n = walk.nextNode() as Text | null) {
    const end = seen + n.length
    if (!open && from < end) {
      range.setStart(n, from - seen)
      open = true
    }
    if (open && to <= end) {
      range.setEnd(n, to - seen)
      return range
    }
    seen = end
  }
  return null
}

/** Select some text to highlight it, copy a link straight to it, or post it. */
export function Marks({ article, slug }: { article: RefObject<HTMLDivElement | null>; slug: string }) {
  const [marks, setMarks] = useState<Mark[]>([])
  const [pick, setPick] = useState<{ x: number; y: number; below: boolean; mark: Mark; text: string } | null>(null)
  const [said, setSaid] = useState("")
  const bar = useRef<HTMLDivElement>(null)
  const key = `marks:${slug}`

  useEffect(() => {
    try {
      setMarks(parseMarks(localStorage.getItem(key)))
    } catch {
      // No storage, no saved highlights.
    }
  }, [key])

  // Paint the highlights without touching the article's own markup.
  useEffect(() => {
    if (!("highlights" in CSS) || !article.current) return
    const blocks = article.current.children
    const ranges = marks.flatMap((m) => (blocks[m.block] ? rangeFor(blocks[m.block], m) ?? [] : []))
    CSS.highlights.set("marks", new Highlight(...ranges))
    return () => { CSS.highlights.delete("marks") }
  }, [marks, article])

  const keep = useCallback((next: Mark[]) => {
    setMarks(next)
    try {
      if (next.length) localStorage.setItem(key, JSON.stringify(next))
      else localStorage.removeItem(key)
    } catch {
      // Highlights then last until the page closes.
    }
  }, [key])

  useEffect(() => {
    let timer = 0
    const look = () => {
      const s = getSelection()
      const root = article.current
      const text = s?.toString().trim() ?? ""
      if (!s || !root || s.isCollapsed || text.length < 3) return setPick(null)
      const r = s.getRangeAt(0)
      const block = [...root.children].findIndex((el) => el.contains(r.startContainer))
      const el = root.children[block]
      if (!el || !el.matches("p, h2, h3, ul, ol, blockquote")) return setPick(null)
      // A selection that runs into the next block is trimmed to the one it started in.
      let from = offset(el, r.startContainer, r.startOffset)
      let to = el.contains(r.endContainer) ? offset(el, r.endContainer, r.endOffset) : el.textContent!.length
      if (to - from < 3) return setPick(null)
      // Whole words only: a link to half a word wouldn't find its way back.
      const all = el.textContent!
      while (from > 0 && /\S/.test(all[from - 1])) from--
      while (to < all.length && /\S/.test(all[to])) to++
      const box = r.getBoundingClientRect()
      const below = box.top < 130 || matchMedia("(pointer: coarse)").matches
      setSaid("")
      setPick({ x: Math.min(innerWidth - 170, Math.max(170, box.left + box.width / 2)), y: below ? box.bottom + 14 : box.top - 14, below, mark: { block, from, to }, text: all.slice(from, to).trim() })
    }
    const later = () => {
      clearTimeout(timer)
      timer = window.setTimeout(look, 180)
    }
    const hide = () => setPick(null)
    document.addEventListener("selectionchange", later)
    addEventListener("scroll", hide, { passive: true })
    return () => {
      clearTimeout(timer)
      document.removeEventListener("selectionchange", later)
      removeEventListener("scroll", hide)
    }
  }, [article])

  if (!pick) return null
  const marked = touches(marks, pick.mark)
  const quote = pick.text.replace(/\s+/g, " ")
  // A text fragment: the browser scrolls to these words and highlights them.
  const words = quote.split(" ")
  const enc = (t: string) => encodeURIComponent(t).replaceAll("-", "%2D")
  const fragment = words.length > 8 ? `${enc(words.slice(0, 4).join(" "))},${enc(words.slice(-4).join(" "))}` : enc(quote)
  const link = () => `${location.origin}${location.pathname}#:~:text=${fragment}`
  const done = () => {
    getSelection()?.removeAllRanges()
    setPick(null)
  }

  return (
    <div ref={bar} className={styles.bar} data-below={pick.below || undefined} style={{ left: pick.x, top: pick.y }} role="toolbar" aria-label="Selected text" onPointerDown={(e) => e.preventDefault()}>
      <button type="button" onClick={() => { keep(marked ? removeMarks(marks, pick.mark) : addMark(marks, pick.mark)); done() }}>{marked ? "Remove highlight" : "Highlight"}</button>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(link())
            setSaid("Copied")
          } catch {
            setSaid("Couldn’t copy")
          }
        }}
      ><span aria-live="polite">{said || "Copy link"}</span></button>
      <a target="_blank" rel="noreferrer" onClick={done} href={`https://x.com/intent/post?text=${encodeURIComponent(`“${quote.length > 200 ? `${quote.slice(0, 199)}…` : quote}”`)}&url=${encodeURIComponent(link())}`}>Post on X</a>
    </div>
  )
}
