"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { feels } from "@/data/sitecraft"
import styles from "./feel.module.css"

const words = ["Light", "that", "feels", "like", "you."]

/** Sitecraft's motion presets, playing on one small scene so the difference is easy to feel. */
export function Feel() {
  const stage = useRef<HTMLDivElement>(null)
  const [pick, setPick] = useState(2)
  const [run, setRun] = useState(0)
  const [seen, setSeen] = useState(false)
  const feel = feels[pick]

  // The first play waits until the scene can be seen.
  useEffect(() => {
    const eye = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true)
        eye.disconnect()
      }
    }, { threshold: 0.45 })
    eye.observe(stage.current!)
    return () => eye.disconnect()
  }, [])

  const vars = {
    "--f-ease": feel.ease, "--f-time": `${feel.duration}ms`, "--f-gap": `${feel.stagger}ms`,
    "--f-far": `${feel.distance}px`, "--f-blur": `${feel.blur}px`,
  } as React.CSSProperties
  const nth = (i: number) => ({ "--i": i }) as React.CSSProperties

  return (
    <div className={styles.feel}>
      <div className={styles.picker} role="group" aria-label="Choose a feel">
        {feels.map((f, i) => (
          <button key={f.name} type="button" aria-pressed={i === pick} onClick={() => { setPick(i); setRun((r) => r + 1) }}>{f.name}</button>
        ))}
      </div>

      <div ref={stage} className={styles.stage} style={vars} data-seen={seen || undefined}>
        <div key={run} className={styles.scene}>
          <div>
            <p className={styles.title}><span className="hidden">{words.join(" ")}</span>{words.map((w, i) => <span key={w} style={nth(i)} aria-hidden>{w} </span>)}</p>
            <p className={styles.sub} style={nth(5)}>Tap to dim. Hold for a slow fade.</p>
            <span className={styles.buy} style={nth(6)}>Add to bag</span>
          </div>
          <div className={styles.photo} style={nth(2)}><Image src="/sitecraft/lumen-lamp.webp" alt="" fill sizes="(max-width: 700px) 90vw, 560px" /></div>
        </div>
      </div>

      <div className={styles.values}>
        <p aria-live="polite"><strong>{feel.name}.</strong> {feel.note}</p>
        <dl>
          <div><dt>Duration</dt><dd>{feel.duration} ms</dd></div>
          <div><dt>Stagger</dt><dd>{feel.stagger} ms</dd></div>
          <div><dt>Distance</dt><dd>{feel.distance} px</dd></div>
          <div><dt>Blur</dt><dd>{feel.blur} px</dd></div>
        </dl>
      </div>
    </div>
  )
}
