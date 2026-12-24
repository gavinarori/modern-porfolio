"use client"

import { useEffect, useRef, useState } from "react"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"
import sims from "./sims.module.css"

const spot = (i: number, n: number) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2
  return { x: 360 + Math.cos(a) * 270, y: 170 + Math.sin(a) * 128 }
}

export function HubRoom() {
  const [clients, setClients] = useState(8)
  const [wave, setWave] = useState<{ id: number; from: number; stage: "in" | "out" | "done" } | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const send = (from: number) => {
    timers.current.forEach(clearTimeout)
    const id = Date.now()
    setWave({ id, from, stage: "in" })
    timers.current = [
      setTimeout(() => setWave({ id, from, stage: "out" }), 620),
      setTimeout(() => setWave({ id, from, stage: "done" }), 1300),
      setTimeout(() => setWave(null), 2600),
    ]
  }
  const resize = (n: number) => {
    timers.current.forEach(clearTimeout)
    setWave(null)
    setClients(n)
  }
  const travel = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ "--x0": `${a.x}px`, "--y0": `${a.y}px`, "--x1": `${b.x}px`, "--y1": `${b.y}px` }) as React.CSSProperties
  const hub = { x: 360, y: 170 }

  return (
    <Exhibit title="One message, every socket" note="A model of the design above. Each circle is one connection with two goroutines: one waiting to read, one waiting to write. Only the hub knows who is connected.">
      <svg viewBox="0 0 720 340" className={sims.stage} role="img" aria-label={`A hub with ${clients} connected clients`}>
        {Array.from({ length: clients }, (_, i) => {
          const p = spot(i, clients)
          return <path key={i} d={`M${p.x} ${p.y}L360 170`} stroke="var(--faint)" strokeWidth="2" />
        })}
        {wave?.stage === "in" && <circle key={wave.id} r="8" fill="var(--fill)" className={sims.dot} style={travel(spot(wave.from, clients), hub)} />}
        {wave?.stage === "out" && Array.from({ length: clients }, (_, i) => i).filter((i) => i !== wave.from).map((i) => <circle key={`${wave.id}-${i}`} r="7" fill="var(--fill)" className={sims.dot} style={travel(hub, spot(i, clients))} />)}
        <circle cx="360" cy="170" r="40" fill={wave?.stage === "out" ? "var(--fill)" : "var(--ink)"} style={{ transition: "fill 200ms" }} />
        <text x="360" y="177" textAnchor="middle" fontSize="20" fontWeight="600" fill={wave?.stage === "out" ? "#fff" : "var(--paper)"}>Hub</text>
        {Array.from({ length: clients }, (_, i) => {
          const p = spot(i, clients)
          const lit = wave && (wave.from === i || (wave.stage === "done" && wave.from !== i))
          return (
            <g key={i} className={sims.client} onClick={() => send(i)}>
              <circle cx={p.x} cy={p.y} r="26" fill="transparent" />
              <circle cx={p.x} cy={p.y} r="17" fill={lit ? "var(--fill)" : "var(--tile)"} stroke={lit ? "var(--fill)" : "var(--dim)"} strokeWidth="2.5" />
            </g>
          )
        })}
      </svg>
      <dl className={styles.facts}>
        <div><dt>Connections</dt><dd>{clients}</dd></div>
        <div><dt>Goroutines, 4 + 2n</dt><dd>{4 + 2 * clients}</dd></div>
        <div><dt>Locks</dt><dd>0</dd></div>
      </dl>
      <div className={styles.row}>
        <button type="button" className="button" onClick={() => send(Math.floor(Math.random() * clients))}>Send a message</button>
        <button type="button" className="button soft" disabled={clients >= 20} onClick={() => resize(clients + 1)}>Connect one more</button>
        <button type="button" className="button soft" disabled={clients <= 2} onClick={() => resize(clients - 1)}>Disconnect one</button>
      </div>
    </Exhibit>
  )
}
