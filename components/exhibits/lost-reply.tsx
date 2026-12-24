"use client"

import { useEffect, useRef, useState } from "react"
import { appendTurn, type Turn } from "@/lib/sims"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"
import sims from "./sims.module.css"

const lines = ["Where is my order?", "It said Tuesday.", "Can you check again?", "Thanks for looking."]
type Step = "idle" | "sent" | "lost" | "again" | "answered"
const said: Record<Step, string> = {
  idle: "The client sends a message, and the reply gets lost on the way back.",
  sent: "The message arrives and is saved.",
  lost: "The reply never gets there. The client only sees a timeout.",
  again: "So it does the sensible thing, and sends the same message again.",
  answered: "",
}

export function LostReply() {
  const [guard, setGuard] = useState(false)
  const [history, setHistory] = useState<Turn[]>([])
  const [step, setStep] = useState<Step>("idle")
  const [round, setRound] = useState(0)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const busy = step !== "idle" && step !== "answered"
  const copies = history.length - new Set(history.map((t) => t.key)).size

  const send = () => {
    const turn = { key: `key-${round + 1}`, text: lines[round % lines.length] }
    setRound(round + 1)
    setStep("sent")
    const write = () => setHistory((h) => appendTurn(h, turn, guard).history)
    timers.current = [
      setTimeout(write, 700),
      setTimeout(() => setStep("lost"), 1300),
      setTimeout(() => setStep("again"), 2900),
      setTimeout(write, 3600),
      setTimeout(() => setStep("answered"), 4300),
    ]
  }
  const reset = (g: boolean) => {
    timers.current.forEach(clearTimeout)
    setGuard(g)
    setHistory([])
    setRound(0)
    setStep("idle")
  }

  return (
    <Exhibit title="The reply gets lost. Then what?" note="The guard is the one in HistoryStore: a write whose key is already there does nothing.">
      <label className={styles.check}><input type="checkbox" checked={guard} onChange={(e) => reset(e.target.checked)} />Send an idempotency key with every write</label>
      <div className={sims.wire} data-step={step}>
        <div className={sims.end}>Client</div>
        <div className={sims.path} aria-hidden><i key={`${round}-${step}`} data-back={step === "lost" || step === "answered" || undefined} /></div>
        <div className={sims.end}>Server</div>
      </div>
      <ol className={sims.turns} aria-label="Conversation history on the server">
        {history.map((t, i) => <li key={i} data-again={history.findIndex((o) => o.key === t.key) < i || undefined}><span>{t.text}</span>{guard && <code>{t.key}</code>}</li>)}
        {!history.length && <li data-empty="">The history is empty</li>}
      </ol>
      <p className={styles.verdict} data-tone={copies ? "bad" : "good"} aria-live="polite">
        {step === "answered" ? (copies ? `Saved twice. The history now has ${copies} ${copies === 1 ? "message" : "messages"} nobody sent.` : "The server had seen that key, so it saved nothing and answered. One message, one record.") : said[step]}
      </p>
      <div className={styles.row}>
        <button type="button" className="button" disabled={busy || round >= 4} onClick={send}>{round ? "Send another" : "Send a message"}</button>
        <button type="button" className="button soft" disabled={!round} onClick={() => reset(guard)}>Start over</button>
      </div>
    </Exhibit>
  )
}
