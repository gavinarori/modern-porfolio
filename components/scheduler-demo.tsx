"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { SchedulerSim } from "@/lib/scheduler-sim"
import styles from "./scheduler-demo.module.css"

const JOBS = 120
const SPEED = 5 // scheduler seconds per real second
const priorities = Array.from({ length: JOBS }, () => 0)

const fresh = (seed: number, headStart = 0) => {
  const sim = new SchedulerSim(priorities, { seed, failRate: 0.05 })
  if (headStart) sim.step(headStart)
  return sim
}

const read = (sim: SchedulerSim) => ({
  nodes: sim.nodes.map((n, i) => ({ name: n.name, role: !n.up ? "Down" : i === sim.leader ? "Leading" : "Standby" })),
  jobs: sim.jobs.map((j) => (j.status === "pending" && j.attempts ? "retry" : j.status)),
  done: sim.count("completed"),
  dead: sim.count("dlq"),
  twice: sim.doubleClaims,
  finished: sim.done,
  canCrash: sim.leaderIsUp && !sim.done,
  events: sim.events.slice(-5),
})

/** 120 jobs, three schedulers, and a button that kills whichever one is in charge. */
export function SchedulerDemo({ log = false }: { log?: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const sim = useRef<SchedulerSim>(null!)
  sim.current ??= fresh(7, 9_000)
  const seed = useRef(8)
  const [view, setView] = useState(() => read(sim.current))
  const [paused, setPaused] = useState(false)
  const [round, setRound] = useState(0)

  useEffect(() => {
    if (paused) return
    let timer = 0
    const stop = () => { clearInterval(timer); timer = 0 }
    const start = () => {
      if (timer || sim.current.done) return
      timer = window.setInterval(() => {
        sim.current.step(80 * SPEED)
        setView(read(sim.current))
        if (sim.current.done) stop()
      }, 80)
    }
    const eye = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.2 })
    eye.observe(root.current!)
    return () => { eye.disconnect(); stop() }
  }, [paused, round])

  // People who prefer less motion start on pause, and can still press resume.
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true) }, [])

  const crash = useCallback(() => {
    sim.current.crashLeader()
    setView(read(sim.current))
    setPaused(false)
  }, [])
  const again = () => {
    sim.current = fresh(seed.current++)
    setView(read(sim.current))
    setPaused(false)
    setRound((r) => r + 1)
  }

  const latest = view.events.at(-1)?.text
  const status = view.finished
    ? `Finished. ${view.done} of ${JOBS} jobs done${view.dead ? `, ${view.dead} set aside after three tries` : ""}, none run twice at once.`
    : latest ?? "Scheduler A is handing out jobs. Try crashing it."

  return (
    <div ref={root} className={styles.demo}>
      <ul className={styles.nodes}>
        {view.nodes.map((n) => <li key={n.name} data-role={n.role}><strong>{n.name}</strong><span>{n.role}</span></li>)}
      </ul>
      <div className={styles.jobs} role="img" aria-label={`${view.done} of ${JOBS} jobs done`}>
        {view.jobs.map((state, i) => <i key={i} data-state={state} />)}
      </div>
      <p className={styles.status} aria-live="polite">{status}</p>
      <div className={styles.actions}>
        {view.finished
          ? <button type="button" className="button" onClick={again}>Run it again</button>
          : <>
              <button type="button" className="button" onClick={crash} disabled={!view.canCrash}>Crash the leader</button>
              <button type="button" className="button soft" onClick={() => setPaused((p) => !p)}>{paused ? "Resume" : "Pause"}</button>
            </>}
      </div>
      {log && (
        <ol className={styles.log} aria-label="What happened">
          {(view.events.length ? view.events : [{ at: 0, text: "Scheduler A holds the lease and is handing out jobs." }]).map((e, i) => (
            <li key={`${e.at}-${i}`}><span>{(e.at / 1000).toFixed(1)} s</span>{e.text}</li>
          ))}
        </ol>
      )}
    </div>
  )
}
