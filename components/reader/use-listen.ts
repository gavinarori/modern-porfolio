"use client"

import { useCallback, useEffect, useRef, useState, type RefObject } from "react"

export const speeds = [0.8, 1, 1.25, 1.5, 1.8]

/** Reads the article aloud with the voice built into the reader's device, one paragraph at a time. */
export function useListen(article: RefObject<HTMLDivElement | null>) {
  const [ready, setReady] = useState(false)
  const [state, setState] = useState<"off" | "on" | "paused">("off")
  const [speed, setSpeed] = useState(1)
  const at = useRef(0)
  const rate = useRef(1)
  const run = useRef(0) // goes up whenever speech restarts, so an old one can't carry on

  useEffect(() => setReady("speechSynthesis" in window), [])

  const parts = useCallback(() => {
    const found = article.current?.querySelectorAll<HTMLElement>(":scope > :is(p, h2, h3, blockquote), :scope > :is(ul, ol) > li")
    return [...(found ?? [])].filter((el) => el.textContent?.trim())
  }, [article])

  const mark = useCallback((el?: HTMLElement) => {
    article.current?.querySelectorAll("[data-speaking]").forEach((e) => e.removeAttribute("data-speaking"))
    el?.setAttribute("data-speaking", "")
  }, [article])

  const stop = useCallback(() => {
    run.current++
    speechSynthesis.cancel()
    mark()
    setState("off")
  }, [mark])

  const speak = useCallback((index: number) => {
    const all = parts()
    const el = all[index]
    if (!el) return stop()
    const mine = ++run.current
    speechSynthesis.cancel()
    at.current = index
    mark(el)
    setState("on")
    const { top, bottom } = el.getBoundingClientRect()
    if (top < 90 || bottom > innerHeight - 90) {
      scrollTo({ top: top + scrollY - innerHeight * 0.3, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
    }
    // Some browsers drop long speech halfway, so it goes in a sentence at a time.
    const sentences = el.textContent!.match(/[^.!?]+(?:[.!?]+["”’)]*(?=\s|$)|$)|\S+/g)?.map((s) => s.trim()).filter(Boolean) ?? []
    sentences.forEach((text, i) => {
      const said = new SpeechSynthesisUtterance(text)
      said.lang = "en-GB"
      said.rate = rate.current
      if (i === sentences.length - 1) said.onend = () => { if (run.current === mine) speak(index + 1) }
      speechSynthesis.speak(said)
    })
  }, [mark, parts, stop])

  useEffect(() => () => {
    run.current++
    if ("speechSynthesis" in window) speechSynthesis.cancel()
  }, [])

  return {
    ready, state, speed, stop,
    /** Starts from the first paragraph on the screen, or carries on after a pause. */
    toggle() {
      if (state === "on") {
        speechSynthesis.pause()
        setState("paused")
      } else if (state === "paused") {
        speechSynthesis.resume()
        setState("on")
      } else speak(Math.max(0, parts().findIndex((el) => el.getBoundingClientRect().bottom > 120)))
    },
    skip: (by: number) => speak(Math.max(0, at.current + by)),
    faster() {
      rate.current = speeds[(speeds.indexOf(rate.current) + 1) % speeds.length]
      setSpeed(rate.current)
      if (state === "on") speak(at.current)
    },
  }
}
