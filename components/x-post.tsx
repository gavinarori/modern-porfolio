"use client"

import { useEffect, useRef, useState } from "react"
import { currentTheme } from "@/lib/theme"
import styles from "./x-post.module.css"

type Widgets = { widgets: { createTweet(id: string, el: HTMLElement, options: Record<string, unknown>): Promise<HTMLElement | undefined> }; ready?(run: (t: Widgets) => void): void }
declare global {
  interface Window { twttr?: Widgets }
}

let script: Promise<Widgets> | undefined

/** Loads X's own embed script once, however many posts are on the page. */
const widgets = () =>
  (script ??= new Promise((resolve, reject) => {
    const tag = document.createElement("script")
    tag.src = "https://platform.x.com/widgets.js"
    tag.async = true
    tag.charset = "utf-8"
    tag.onload = () => (window.twttr?.ready ? window.twttr.ready(resolve) : reject(new Error("X widgets did not start")))
    tag.onerror = () => {
      script = undefined
      reject(new Error("X widgets are blocked"))
    }
    document.head.append(tag)
  }))

/** A post from X. The words are on the page from the start, and X's embed replaces them when it's near the screen. */
export function XPost({ id, url, text, date }: { id: string; url: string; text: string; date: string }) {
  const box = useRef<HTMLDivElement>(null)
  const slot = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    let turn = 0
    const draw = async () => {
      const mine = ++turn
      try {
        const x = await widgets()
        const holder = document.createElement("div")
        holder.style.cssText = "position:absolute;inset:0;visibility:hidden"
        slot.current?.append(holder)
        const post = await x.widgets.createTweet(id, holder, { theme: currentTheme(), dnt: true, conversation: "none", align: "center", lang: "en" })
        if (mine !== turn || !post) return holder.remove()
        // Swap only once the new one is ready, so changing theme doesn't leave a gap.
        ;[...slot.current!.children].forEach((el) => el !== holder && el.remove())
        holder.style.cssText = ""
        setLive(true)
      } catch {
        // Blocked or offline. The words and the link are already on the page.
      }
    }
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      near.disconnect()
      draw()
      addEventListener("themechange", draw)
    }, { rootMargin: "700px" })
    near.observe(box.current!)
    return () => {
      turn++
      near.disconnect()
      removeEventListener("themechange", draw)
    }
  }, [id])

  return (
    <div ref={box} className={styles.post}>
      {!live && (
        <blockquote className={styles.words}>
          <p className={styles.who}><strong>Gavin Arori</strong><span>@gavinogwanwa</span></p>
          <p className={styles.text} dir="ltr" lang="en">{text}</p>
          <a className="link" href={url} target="_blank" rel="noreferrer">Read it on X, {date}</a>
        </blockquote>
      )}
      <div ref={slot} className={styles.slot} />
    </div>
  )
}
