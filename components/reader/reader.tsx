"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { Contents } from "@/components/contents"
import { apply, defaults, load, save, type Reading } from "@/lib/reading"
import { Icon } from "./icons"
import { ArticleMap } from "./map"
import { Marks } from "./marks"
import styles from "./reader.module.css"
import { TextPanel } from "./text-panel"
import { useListen } from "./use-listen"

type Props = { slug: string; minutes: number; headings: { id: string; text: string }[]; children: ReactNode; end: ReactNode }

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect

/** Everything around an article: contents, map, text settings, listening, focus and picking up where you left off. */
export function Reader({ slug, minutes, headings, children, end }: Props) {
  const text = useRef<HTMLDivElement>(null)
  const [reading, setReading] = useState<Reading>(defaults)
  const [focus, setFocus] = useState(false)
  const [left, setLeft] = useState(minutes)
  const [inside, setInside] = useState(false)
  const [resume, setResume] = useState<{ block: number; name: string } | null>(null)
  const listen = useListen(text)

  useBeforePaint(() => {
    const saved = load()
    setReading(saved)
    apply(saved)
  }, [])

  const change = useCallback((next: Reading) => {
    // Hold the paragraph being read in place while the text around it changes size.
    const anchor = [...(text.current?.children ?? [])].find((el) => el.getBoundingClientRect().bottom > 120)
    const before = anchor?.getBoundingClientRect().top ?? 0
    setReading(next)
    save(next)
    apply(next)
    if (anchor && before < innerHeight) scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: "instant" })
  }, [])

  // Where the reader is: minutes left, the paragraph in focus, and a place to come back to.
  useEffect(() => {
    const el = text.current!
    const key = `place:${slug}`
    let frame = 0
    let near: Element | null = null
    let saveLater = 0

    const update = () => {
      frame = 0
      const box = el.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight)))
      setLeft(Math.ceil(minutes * (1 - progress)))
      if (scrollY > innerHeight * 1.4) setResume(null)
      setInside(box.top < innerHeight * 0.7 && box.bottom > innerHeight * 0.5)
      const line = innerHeight * 0.38
      const now = [...el.children].find((c) => c.getBoundingClientRect().bottom > line) ?? null
      if (now !== near) {
        near?.removeAttribute("data-near")
        now?.setAttribute("data-near", "")
        near = now
      }
      clearTimeout(saveLater)
      saveLater = window.setTimeout(() => {
        try {
          if (progress > 0.03 && progress < 0.96) localStorage.setItem(key, String([...el.children].indexOf(near!)))
          else if (progress >= 0.96) localStorage.removeItem(key)
        } catch {
          // Without storage there is nothing to come back to, and nothing breaks.
        }
      }, 400)
    }

    try {
      const block = Number(localStorage.getItem(key))
      const target = el.children[block]
      if (block > 3 && target && !location.hash && scrollY < innerHeight) {
        const heads = [...el.children].slice(0, block + 1).filter((c) => c.tagName === "H2")
        setResume({ block, name: heads.at(-1)?.textContent ?? "the introduction" })
      }
    } catch {
      // As above.
    }

    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    addEventListener("scroll", queue, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(saveLater)
      removeEventListener("scroll", queue)
    }
  }, [slug, minutes])

  const carryOn = () => {
    const el = text.current?.children[resume!.block]
    setResume(null)
    if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.3 })
  }

  const time = left > 0 ? `${left} min left` : "Finished"
  const tools = listen.state === "off" ? (
    <>
      <button type="button" popoverTarget="text-settings" aria-label="Text settings" title="Text settings"><Icon name="text" /></button>
      {listen.ready && <button type="button" onClick={listen.toggle} aria-label="Listen to this article" title="Listen"><Icon name="listen" /></button>}
      <button type="button" aria-pressed={focus} onClick={() => setFocus(!focus)} aria-label="Focus on one paragraph" title="Focus on one paragraph"><Icon name="focus" /></button>
    </>
  ) : (
    <>
      <button type="button" onClick={() => listen.skip(-1)} aria-label="Previous paragraph"><Icon name="back" /></button>
      <button type="button" onClick={listen.toggle} aria-label={listen.state === "on" ? "Pause" : "Carry on"}><Icon name={listen.state === "on" ? "pause" : "play"} /></button>
      <button type="button" onClick={() => listen.skip(1)} aria-label="Next paragraph"><Icon name="next" /></button>
      <button type="button" onClick={listen.faster} aria-label={`Speed ${listen.speed}. Change it`} className={styles.speed}>{listen.speed}×</button>
      <button type="button" onClick={listen.stop} aria-label="Stop listening"><Icon name="close" /></button>
    </>
  )

  return (
    <div className={styles.reader} data-reader="" data-focus={focus || undefined}>
      <div className={`wrap ${styles.body}`}>
        <aside className={styles.side}><Contents headings={headings} /></aside>
        <div className={styles.column}>
          <div ref={text} id="article-text" className={`prose ${styles.text}`}>{children}</div>
          {end}
        </div>
        <aside className={styles.tools} aria-label="Reading tools">
          <ArticleMap article={text} headings={headings} />
          <p>{time}</p>
          <div className={styles.buttons} data-playing={listen.state !== "off" || undefined}>{tools}</div>
        </aside>
      </div>

      <div className={styles.pill} data-shown={inside || undefined} inert={!inside}>
        <button type="button" popoverTarget="article-map" className={styles.time}><Icon name="map" />{time}</button>
        {tools}
      </div>

      <div id="text-settings" popover="auto" className={styles.sheet} aria-label="Text settings"><TextPanel value={reading} onChange={change} /></div>
      <div id="article-map" popover="auto" className={`${styles.sheet} ${styles.mapSheet}`} aria-label="Map of this article">
        <div><ArticleMap article={text} headings={headings} /></div>
        <ul>{headings.map((h) => <li key={h.id}><a href={`#${h.id}`} onClick={() => document.getElementById("article-map")?.hidePopover()}>{h.text}</a></li>)}</ul>
      </div>

      {resume && (
        <div className={styles.resume} role="status">
          <p>You stopped at <strong>{resume.name}</strong></p>
          <button type="button" className={styles.go} onClick={carryOn}>Carry on</button>
          <button type="button" className={styles.shut} aria-label="Dismiss" onClick={() => setResume(null)}><Icon name="close" size={18} /></button>
        </div>
      )}
      <Marks article={text} slug={slug} />
    </div>
  )
}
