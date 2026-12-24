"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import styles from "./gallery.module.css"

type Slide = { name: string; line: string; image: string; url: string }

export function Gallery({ slides, label }: { slides: Slide[]; label: string }) {
  const track = useRef<HTMLUListElement>(null)
  const [ends, setEnds] = useState({ first: true, last: false })

  useEffect(() => {
    const el = track.current!
    const update = () => setEnds({ first: el.scrollLeft < 8, last: el.scrollLeft > el.scrollWidth - el.clientWidth - 8 })
    update()
    el.addEventListener("scroll", update, { passive: true })
    addEventListener("resize", update)
    return () => {
      el.removeEventListener("scroll", update)
      removeEventListener("resize", update)
    }
  }, [])

  const move = (by: 1 | -1) => {
    const el = track.current!
    const slide = el.children[0] as HTMLElement
    el.scrollBy({ left: by * (slide.offsetWidth + 20), behavior: "smooth" })
  }

  return (
    <div className={styles.gallery}>
      <ul ref={track} className={styles.track} aria-label={label}>
        {slides.map((s) => (
          <li key={s.name}>
            <a href={s.url} target="_blank" rel="noreferrer">
              <span className={styles.frame}><Image src={s.image} alt={`${s.name}, a Sitecraft template`} fill sizes="(max-width: 700px) 86vw, 900px" /></span>
              <span className={styles.caption}><strong>{s.name}.</strong> {s.line}</span>
            </a>
          </li>
        ))}
      </ul>
      <div className={`wrap ${styles.controls}`}>
        <button type="button" onClick={() => move(-1)} disabled={ends.first} aria-label="Previous template"><Chevron d="M12.5 4 6.5 10l6 6" /></button>
        <button type="button" onClick={() => move(1)} disabled={ends.last} aria-label="Next template"><Chevron d="M7.5 4l6 6-6 6" /></button>
      </div>
    </div>
  )
}

const Chevron = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
)
