"use client"

import { useEffect, useRef, useState } from "react"
import { REGISTRATIONS_AN_HOUR, signIns } from "@/lib/sims"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"
import sims from "./sims.module.css"

const PEOPLE = 25
const stages = ["Register", "Approve", "Get a token", "Signed in"]

export function SignIns() {
  const [once, setOnce] = useState(false)
  const [stage, setStage] = useState(-1)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const result = signIns(PEOPLE, once)
  const done = stage === 3

  const run = () => {
    timers.current.forEach(clearTimeout)
    setStage(0)
    timers.current = [1, 2, 3].map((s) => setTimeout(() => setStage(s), s * 850))
  }
  const choose = (v: boolean) => {
    timers.current.forEach(clearTimeout)
    setOnce(v)
    setStage(-1)
  }
  const at = (i: number) => {
    if (stage < 0) return -1
    if (!once && i >= REGISTRATIONS_AN_HOUR) return 0
    return once && stage === 0 ? (i === 0 ? 0 : -1) : stage
  }

  return (
    <Exhibit title="Twenty-five people sign in" note={`The limit is the authorization server’s own default: ${REGISTRATIONS_AN_HOUR} registrations an hour.`}>
      <fieldset className={styles.choice}>
        <legend>Register the app</legend>
        <label className={styles.check}><input type="radio" name="register" checked={!once} onChange={() => choose(false)} />for every person who signs in</label>
        <label className={styles.check}><input type="radio" name="register" checked={once} onChange={() => choose(true)} />once</label>
      </fieldset>
      <div className={sims.stages} aria-hidden>
        {stages.map((name, s) => (
          <div key={name}>
            <p className={sims.label}>{name}</p>
            <div className={styles.dots}>{Array.from({ length: PEOPLE }, (_, i) => i).filter((i) => at(i) === s).map((i) => <i key={i} className={sims.pop} style={{ animationDelay: `${i * 14}ms` }} data-bad={s === 0 && stage > 0 ? "" : undefined} />)}</div>
          </div>
        ))}
      </div>
      <p className={styles.verdict} data-tone={done && result.refused ? "bad" : "good"} aria-live="polite">
        {!done ? (stage < 0 ? "Everyone arrives in the same few hundred milliseconds." : "Signing in…")
          : result.refused ? `${result.in} got in. ${result.refused} were refused, and they did nothing wrong.`
          : "One registration, 25 sign-ins, nobody refused."}
      </p>
      <div className={styles.row}><button type="button" className="button" disabled={stage >= 0 && !done} onClick={run}>{done ? "Send them again" : "Send them in"}</button></div>
    </Exhibit>
  )
}
