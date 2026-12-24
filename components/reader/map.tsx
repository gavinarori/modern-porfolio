"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import { drawSkeleton, readBlocks, type Skeleton } from "@/lib/skeleton"
import styles from "./map.module.css"

type Props = { article: RefObject<HTMLDivElement | null>; headings: { id: string; text: string }[]; onJump?: () => void }

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** The article as a small drawing. The part behind you is blue. Drag the window, or press anywhere, to move. */
export function ArticleMap({ article, headings, onJump }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const lens = useRef<HTMLDivElement>(null)
  const read = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [art, setArt] = useState<Skeleton | null>(null)
  const [label, setLabel] = useState<{ y: number; text: string } | null>(null)
  const layout = useRef({ height: 1, marks: [] as { top: number; text: string }[] })
  const grip = useRef<number | null>(null)

  // Redraw whenever the article changes shape: new font, wider lines, an opened simulation.
  useEffect(() => {
    const text = article.current
    const frame = box.current
    if (!text || !frame) return
    let pending = 0
    const measure = () => {
      pending = 0
      const full = text.offsetHeight
      const [w, h] = [frame.clientWidth, frame.clientHeight]
      if (!w || !h) return
      const top = text.getBoundingClientRect().top
      layout.current = {
        height: full,
        marks: headings.flatMap((m) => {
          const el = document.getElementById(m.id)
          return el ? [{ top: el.getBoundingClientRect().top - top, text: m.text }] : []
        }),
      }
      setSize({ w, h })
      setArt(drawSkeleton(readBlocks(text), w, h, full))
      dispatchEvent(new Event("scroll"))
    }
    const queue = () => {
      if (!pending) pending = requestAnimationFrame(measure)
    }
    const watch = new ResizeObserver(queue)
    watch.observe(text)
    watch.observe(frame)
    return () => {
      watch.disconnect()
      cancelAnimationFrame(pending)
    }
  }, [article, headings])

  // Follow the page.
  useEffect(() => {
    const text = article.current
    if (!text) return
    let frame = 0
    const place = () => {
      frame = 0
      const { height } = layout.current
      const passed = -text.getBoundingClientRect().top
      const view = Math.min(innerHeight, height)
      const from = clamp(passed, 0, height - view)
      const progress = clamp(passed / Math.max(1, height - view), 0, 1)
      const done = ((from + view * progress) / height) * 100
      lens.current!.style.top = `${(from / height) * 100}%`
      lens.current!.style.height = `${(view / height) * 100}%`
      read.current!.style.clipPath = `inset(0 0 ${100 - done}% 0)`
      box.current!.setAttribute("aria-valuenow", String(Math.round(progress * 100)))
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(place)
    }
    place()
    addEventListener("scroll", queue, { passive: true })
    addEventListener("resize", queue)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener("scroll", queue)
      removeEventListener("resize", queue)
    }
  }, [article])

  const share = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect()
    return clamp((e.clientY - r.top) / r.height, 0, 1)
  }
  /** Moves the page so `part` of the article sits at the top of the screen. */
  const go = (part: number, behavior: ScrollBehavior) => {
    const text = article.current!
    scrollTo({ top: text.getBoundingClientRect().top + scrollY + part * layout.current.height, behavior })
  }
  const name = (part: number) => {
    const y = part * layout.current.height
    const at = layout.current.marks.filter((m) => m.top <= y + 4).at(-1)
    setLabel({ y: part * 100, text: at?.text ?? "Introduction" })
  }

  return (
    <div
      ref={box}
      className={styles.map}
      role="scrollbar"
      tabIndex={0}
      aria-label="Map of this article"
      aria-controls="article-text"
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      onPointerDown={(e) => {
        if (e.button) return
        e.currentTarget.setPointerCapture(e.pointerId)
        const at = share(e)
        const l = lens.current!
        const [top, height] = [parseFloat(l.style.top) / 100, parseFloat(l.style.height) / 100]
        const inside = at >= top && at <= top + height
        grip.current = inside ? at - top : height / 2
        if (!inside) go(at - height / 2, "smooth")
        name(at)
      }}
      onPointerMove={(e) => {
        const at = share(e)
        name(at)
        if (grip.current !== null && e.buttons) go(at - grip.current, "instant")
      }}
      onPointerUp={() => {
        grip.current = null
        onJump?.()
      }}
      onPointerCancel={() => { grip.current = null }}
      onPointerLeave={() => { if (grip.current === null) setLabel(null) }}
      onKeyDown={(e) => {
        const step = { ArrowDown: 120, ArrowUp: -120, PageDown: innerHeight * 0.85, PageUp: -innerHeight * 0.85 }[e.key]
        if (step) scrollBy({ top: step })
        else if (e.key === "Home") go(0, "smooth")
        else if (e.key === "End") go(1 - innerHeight / layout.current.height, "smooth")
        else return
        e.preventDefault()
      }}
    >
      <Drawing art={art} size={size} />
      <div ref={read} className={styles.read}><Drawing art={art} size={size} /></div>
      <div ref={lens} className={styles.lens} />
      {label && <span className={styles.label} style={{ top: `${label.y}%` }} aria-hidden>{label.text}</span>}
    </div>
  )
}

function Drawing({ art, size }: { art: Skeleton | null; size: { w: number; h: number } }) {
  if (!art) return null
  return (
    <svg viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden fill="none" stroke="currentColor" strokeLinecap="round">
      <path d={art.live} fill="currentColor" stroke="none" opacity="0.55" />
      <path d={art.boxes} fill="currentColor" stroke="none" opacity="0.7" />
      <path d={art.outlines} strokeWidth="1.1" opacity="0.75" />
      <path d={art.lines} strokeWidth="1.6" opacity="0.8" />
      <path d={art.subheads} strokeWidth="2.6" />
      <path d={art.heads} strokeWidth="3.6" />
    </svg>
  )
}
