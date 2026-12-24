"use client"

import { useEffect, useState } from "react"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"
import sims from "./sims.module.css"

type Event = { id: number; state: "waiting" | "read" | "lost" }

export function Replay() {
  const [kafka, setKafka] = useState(true)
  const [running, setRunning] = useState(true)
  const [events, setEvents] = useState<Event[]>([])
  const waiting = events.filter((e) => e.state === "waiting").length
  const lost = events.filter((e) => e.state === "lost").length

  // While Spark is up, it reads the oldest waiting event, one at a time.
  useEffect(() => {
    if (!running || !waiting) return
    const timer = setTimeout(() => setEvents((all) => {
      const next = all.findIndex((e) => e.state === "waiting")
      return all.map((e, i) => (i === next ? { ...e, state: "read" } : e))
    }), 260)
    return () => clearTimeout(timer)
  }, [running, waiting, events])

  const send = () => setEvents((all) => [...all, ...Array.from({ length: 5 }, (_, i): Event => ({ id: all.length + i, state: kafka || running ? "waiting" : "lost" }))])
  const choose = (k: boolean) => {
    setKafka(k)
    setEvents([])
    setRunning(true)
  }

  return (
    <Exhibit title="Stop Spark for a moment" note="A model of one producer, one topic and one reader. A direct call that nobody answers is counted as lost here. In practice the producer could also wait, and then it’s the producer that stops.">
      <fieldset className={styles.choice}>
        <legend>The producer</legend>
        <label className={styles.check}><input type="radio" name="path" checked={!kafka} onChange={() => choose(false)} />calls Spark directly</label>
        <label className={styles.check}><input type="radio" name="path" checked={kafka} onChange={() => choose(true)} />writes to a Kafka topic</label>
      </fieldset>
      <ol className={sims.log} aria-label="Events, oldest first">
        {events.map((e) => <li key={e.id} data-state={e.state}>{e.id}</li>)}
        {events.length < 25 && Array.from({ length: 25 - events.length }, (_, i) => <li key={`e${i}`} data-state="empty" aria-hidden />)}
      </ol>
      <p className={styles.verdict} data-tone={lost ? "bad" : "good"} aria-live="polite">
        {!events.length ? "Send some events, then stop Spark and send some more."
          : lost ? `${lost} events lost. Nobody was there to take them.`
          : waiting && !running ? `${waiting} events waiting in the topic. The producer didn’t notice a thing.`
          : waiting ? "Spark is catching up from where it stopped."
          : `All ${events.length} events read, in order.`}
      </p>
      <div className={styles.row}>
        <button type="button" className="button" disabled={events.length >= 50} onClick={send}>Send five events</button>
        <button type="button" className="button soft" onClick={() => setRunning(!running)}>{running ? "Stop Spark" : "Start Spark again"}</button>
        <button type="button" className="button soft" disabled={!events.length} onClick={() => choose(kafka)}>Start over</button>
      </div>
    </Exhibit>
  )
}
