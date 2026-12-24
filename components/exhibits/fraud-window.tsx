"use client"

import { useEffect, useRef, useState } from "react"
import { inWindow } from "@/lib/sims"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"
import sims from "./sims.module.css"

const SPAN = 10_000
const SHOWN = 16_000
const LIMIT = 20
const px = (age: number) => 700 - (age / SHOWN) * 700

export function FraudWindow() {
  const [times, setTimes] = useState<number[]>([])
  const [now, setNow] = useState(0)
  const [flagged, setFlagged] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const count = inWindow(times, now, SPAN)

  // The clock only runs while there is something on the timeline.
  useEffect(() => {
    if (!times.length) return
    let frame = requestAnimationFrame(function tick() {
      const t = performance.now()
      setNow(t)
      setTimes((all) => (all.length && all[0] < t - SHOWN - 400 ? all.filter((x) => x > t - SHOWN - 400) : all))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [times.length === 0]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (count > LIMIT) setFlagged(true) }, [count])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const click = () => {
    const t = performance.now()
    setNow(t)
    setTimes((all) => [...all, t])
  }
  const bot = () => { timers.current = Array.from({ length: 40 }, (_, i) => setTimeout(click, i * 20)) }

  return (
    <Exhibit title="Try to get flagged" note={`Your clicks are the events. The ten-second window is the one the pipeline uses. The limit of ${LIMIT} is mine, for this page. The bot clicks fifty times a second, like the one in the introduction.`}>
      <svg viewBox="0 0 700 100" className={sims.stage} aria-hidden>
        <rect x={px(SPAN)} y="6" width={700 - px(SPAN)} height="92" rx="14" fill={count > LIMIT ? "var(--blush)" : "var(--tile)"} />
        <path d="M0 98H700" stroke="var(--line)" strokeWidth="2" />
        {times.map((t, i) => {
          const age = now - t
          return <rect key={`${t}-${i}`} x={px(age) - 2.5} y="26" width="5" height="60" rx="2.5" fill={age > SPAN ? "var(--dim)" : count > LIMIT ? "var(--red)" : "var(--fill)"} />
        })}
      </svg>
      <p className={sims.axis} aria-hidden><span>10 seconds ago</span><span>now</span></p>
      <dl className={styles.facts}><div><dt>Your events in the window</dt><dd>{count}<small> of {LIMIT} allowed</small></dd></div></dl>
      <p className={styles.verdict} data-tone={flagged ? "bad" : "good"} aria-live="polite">
        {flagged ? (count > LIMIT ? "Flagged. An alert is on its way to the alerts topic while you’re still clicking." : "You were flagged, seconds after it started. The nightly job would have found out tomorrow.") : count ? "Looks like a person so far." : "Shop normally, or don’t."}
      </p>
      <div className={styles.row}>
        <button type="button" className="button" onClick={click}>Add to cart</button>
        <button type="button" className="button soft" onClick={bot}>Let a bot do it</button>
        {flagged && count <= LIMIT && <button type="button" className="button soft" onClick={() => { setTimes([]); setFlagged(false) }}>Clear my name</button>}
      </div>
    </Exhibit>
  )
}
