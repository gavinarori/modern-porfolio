"use client"

import { useRouter } from "next/navigation"
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react"
import { Icon } from "@/components/reader/icons"
import { kinds, pieces, search, type Entry, type Hit } from "@/lib/search"
import { currentTheme, setTheme } from "@/lib/theme"
import styles from "./search.module.css"

const OPEN = "opensearch"
export const openSearch = () => dispatchEvent(new Event(OPEN))

let index: Promise<Entry[]> | undefined
const loadIndex = () =>
  (index ??= fetch("/search.json")
    .then((r) => (r.ok ? (r.json() as Promise<Entry[]>) : Promise.reject(new Error(`Search returned ${r.status}`))))
    .catch((e) => {
      index = undefined
      throw e
    }))

/** One search box for the whole site: Ctrl or Command and K, a slash, or the icon in the bar. */
export function Search() {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const [failed, setFailed] = useState(false)
  const [typed, setTyped] = useState("")
  const [pick, setPick] = useState(0)
  const query = useDeferredValue(typed.trim())

  useEffect(() => {
    const open = () => {
      const d = dialog.current!
      if (d.open) return
      document.querySelectorAll<HTMLElement>(":popover-open").forEach((p) => p.hidePopover())
      setTyped("")
      setPick(0)
      setFailed(false)
      d.showModal()
      loadIndex().then(setEntries, () => setFailed(true))
    }
    const keys = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]")
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey)) {
        e.preventDefault()
        open()
      }
    }
    addEventListener(OPEN, open)
    addEventListener("keydown", keys)
    return () => {
      removeEventListener(OPEN, open)
      removeEventListener("keydown", keys)
    }
  }, [])

  // Grouped by kind, with the group holding the best match first.
  const groups = useMemo(() => {
    const hits: Hit[] = query
      ? search(entries, query)
      : entries.filter((e) => e.kind === "Articles" || (e.kind === "Pages" && e.href !== "#contact")).map((e) => ({ ...e, score: 0 }))
    const by = new Map<string, Hit[]>()
    for (const h of hits) by.set(h.kind, [...(by.get(h.kind) ?? []), h])
    const order = [...by.keys()]
    if (!query) order.sort((a, b) => kinds.indexOf(a as Hit["kind"]) - kinds.indexOf(b as Hit["kind"]))
    return order.map((kind) => ({ kind, hits: by.get(kind)! }))
  }, [entries, query])
  const flat = groups.flatMap((g) => g.hits)
  const current = Math.min(pick, flat.length - 1)

  useEffect(() => {
    list.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" })
  }, [current, query])

  const go = (hit: Hit | undefined, newTab = false) => {
    if (!hit) return
    dialog.current!.close()
    if (/^https?:/.test(hit.href)) window.open(hit.href, "_blank", "noreferrer")
    else if (newTab) window.open(hit.href, "_blank")
    else if (hit.href.startsWith("#")) location.hash = hit.href
    else router.push(hit.href)
  }

  return (
    <dialog ref={dialog} className={styles.dialog} aria-label="Search the site" onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      <div className={styles.box}>
        <div className={styles.field}>
          <Icon name="search" />
          <input
            ref={input} autoFocus type="text" value={typed} placeholder="Search articles, projects, skills" enterKeyHint="go"
            autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
            role="combobox" aria-expanded={flat.length > 0} aria-controls="search-results" aria-autocomplete="list" aria-label="Search"
            aria-activedescendant={current >= 0 && flat.length ? `hit-${current}` : undefined}
            onChange={(e) => { setTyped(e.target.value); setPick(0) }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") setPick((current + 1) % Math.max(1, flat.length))
              else if (e.key === "ArrowUp") setPick((current - 1 + flat.length) % Math.max(1, flat.length))
              else if (e.key === "Enter") go(flat[current], e.metaKey || e.ctrlKey)
              else return
              e.preventDefault()
            }}
          />
          <button type="button" onClick={() => dialog.current!.close()} aria-label="Close search"><Icon name="close" size={18} /></button>
        </div>

        <div ref={list} id="search-results" role="listbox" aria-label="Results" className={styles.results}>
          {groups.map((g) => (
            <div key={g.kind} role="group" aria-label={g.kind}>
              <p className={styles.kind} aria-hidden>{g.kind === "Articles" && !query ? "Read something" : g.kind === "Pages" && !query ? "Go somewhere" : g.kind}</p>
              {g.hits.map((h) => {
                const i = flat.indexOf(h)
                return (
                  <div key={h.href + h.title} id={`hit-${i}`} role="option" aria-selected={i === current} className={styles.hit} onPointerMove={() => setPick(i)} onClick={(e) => go(h, e.metaKey || e.ctrlKey)}>
                    {h.cover && <Mini cover={h.cover} />}
                    <span>
                      <strong><Marked text={h.title} query={query} /></strong>
                      {(h.quote || h.line) && <small><Marked text={h.kind === "Inside articles" ? (h.quote ?? h.line!) : (h.line ?? h.quote!)} query={query} /></small>}
                      {h.kind === "Inside articles" && h.quote && <small className={styles.from}>{h.line}</small>}
                    </span>
                  </div>
                )
              })}
            </div>
          ))}
          {!query && (
            <div role="group" aria-label="Do something">
              <p className={styles.kind} aria-hidden>Do something</p>
              <button type="button" className={styles.hit} onClick={(e) => { dialog.current!.close(); setTheme(currentTheme() === "dark" ? "light" : "dark", { x: e.clientX || innerWidth / 2, y: e.clientY || 80 }) }}><span><strong>Switch between light and dark</strong></span></button>
            </div>
          )}
        </div>
        <p className={styles.empty} aria-live="polite">
          {failed ? "Search didn’t load. Check your connection, then close this and open it again." : query && entries.length > 0 && flat.length === 0 ? `Nothing matches “${query}”. Try a tool or an idea, like Kafka or retries.` : ""}
        </p>
      </div>
    </dialog>
  )
}

function Marked({ text, query }: { text: string; query: string }) {
  return pieces(text, query).map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : p.text))
}

function Mini({ cover: [ground, light, accent] }: { cover: NonNullable<Entry["cover"]> }) {
  return (
    <svg className={styles.mini} viewBox="0 0 32 48" aria-hidden>
      <rect width="32" height="48" rx="3" fill={ground} />
      <path d="M5 8h18M5 13h12" stroke={light} strokeWidth="2.6" />
      <path d="M0 38c6 0 6-12 11-12s5 14 10 14 5-10 11-10" fill="none" stroke={accent} strokeWidth="2.6" />
    </svg>
  )
}
