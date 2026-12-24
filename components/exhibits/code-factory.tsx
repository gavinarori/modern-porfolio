"use client"

import { useEffect, useRef, useState } from "react"
import { SERVERS, shortCode } from "@/lib/short-codes"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"

const number = new Intl.NumberFormat("en-GB")

export function CodeFactory() {
  const counters = useRef<number[]>(Array(SERVERS).fill(0))
  const seen = useRef(new Set<string>())
  const [shuffle, setShuffle] = useState(true)
  const [server, setServer] = useState(7)
  const [recent, setRecent] = useState<string[]>([])
  const [made, setMade] = useState(0)
  const [clashes, setClashes] = useState(0)

  function issue(from: number, count: number, mixed = shuffle) {
    const codes: string[] = []
    let hits = 0
    for (let i = 0; i < count; i++) {
      const code = shortCode(from, counters.current[from]++, mixed)
      if (seen.current.has(code)) hits++
      seen.current.add(code)
      codes.push(code)
    }
    return { codes, hits }
  }

  function press(from: number, count = 8, mixed = shuffle) {
    const { codes, hits } = issue(from, count, mixed)
    setServer(from)
    setRecent(codes.slice(-8))
    setMade((m) => m + count)
    setClashes((c) => c + hits)
  }

  function everyone() {
    let hits = 0
    for (let s = 0; s < SERVERS; s++) hits += issue(s, 200).hits
    setMade((m) => m + SERVERS * 200)
    setClashes((c) => c + hits)
  }

  function reset(mixed: boolean) {
    counters.current = Array(SERVERS).fill(0)
    seen.current = new Set()
    setMade(0)
    setClashes(0)
    setShuffle(mixed)
    press(server, 8, mixed)
  }

  // Show a few codes straight away.
  useEffect(() => press(7), [])

  return (
    <Exhibit
      title="Fifty servers, no questions asked"
      note="This runs for real in your browser. Every code is a private counter with the server's number in its last six bits, then a reversible shuffle, written in base 62. Each new code is checked against every earlier one, only to prove the check was never needed."
    >
      <div className={styles.factory}>
        <div className={styles.servers} role="group" aria-label="Pick a server">
          {Array.from({ length: SERVERS }, (_, i) => (
            <button key={i} type="button" aria-pressed={i === server} aria-label={`Server ${i}`} onClick={() => press(i)}>{i}</button>
          ))}
        </div>
        <div>
          <p><strong>Server {server}</strong> handed out</p>
          <ol className={styles.codes} aria-live="polite">{recent.map((c) => <li key={c}>{c}</li>)}</ol>
          <label className={styles.check} style={{ marginTop: 12 }}>
            <input type="checkbox" checked={shuffle} onChange={(e) => reset(e.target.checked)} />
            Shuffle, so nobody can guess the next code
          </label>
          <dl className={styles.facts}>
            <div><dt>Codes made</dt><dd>{number.format(made)}</dd></div>
            <div><dt>Collisions</dt><dd>{clashes}</dd></div>
          </dl>
        </div>
      </div>
      <div className={styles.row}>
        <button type="button" className="button" onClick={everyone}>Make 10,000 codes on all 50 servers</button>
      </div>
    </Exhibit>
  )
}
