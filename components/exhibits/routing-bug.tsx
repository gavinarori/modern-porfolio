"use client"

import { useMemo, useState } from "react"
import { hash, rng } from "@/lib/random"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"

const INSTANCES = ["A", "B", "C"]
type Rule = "token" | "ip"

/** 25 clients, each with an address and a token. */
function burst(seed: number) {
  const r = rng(seed)
  const byte = () => Math.floor(r() * 254) + 1
  return Array.from({ length: 25 }, () => ({
    ip: `${byte()}.${byte()}.${byte()}.${byte()}`,
    token: Array.from({ length: 4 }, () => Math.floor(r() * 2 ** 32).toString(36)).join(""),
  }))
}
const instanceFor = (key: string) => (hash(key) >>> 7) % INSTANCES.length

export function RoutingBug() {
  const [rule, setRule] = useState<Rule>("token")
  const [seed, setSeed] = useState(4)
  const calls = useMemo(
    () => burst(seed).map(({ ip, token }) => {
      const signedInAt = instanceFor(ip) // no token exists yet, so the address decides
      const calledAt = rule === "ip" ? instanceFor(ip) : instanceFor(token)
      return { calledAt, ok: signedInAt === calledAt }
    }),
    [rule, seed],
  )
  const failed = calls.filter((c) => !c.ok).length

  return (
    <Exhibit
      title="Same client, wrong instance"
      note="A simulation of the bug. Every client signs in first, and sign-in is always routed by address because there's no token yet. The square shows where its first real call lands."
    >
      <fieldset className={styles.choice}>
        <legend>After sign-in, send each call by</legend>
        <label className={styles.check}><input type="radio" name="rule" checked={rule === "token"} onChange={() => setRule("token")} />a hash of its token</label>
        <label className={styles.check}><input type="radio" name="rule" checked={rule === "ip"} onChange={() => setRule("ip")} />the client's address, like sign-in</label>
      </fieldset>
      <div className={styles.lanes}>
        {INSTANCES.map((name, i) => (
          <div key={name} className={styles.lane}>
            <p className={styles.laneName}>Instance {name}</p>
            <div className={styles.dots} aria-hidden>
              {calls.filter((c) => c.calledAt === i).map((c, k) => <i key={k} data-bad={c.ok ? undefined : ""} />)}
            </div>
          </div>
        ))}
      </div>
      <p className={styles.verdict} data-tone={failed ? "bad" : "good"} aria-live="polite">
        {failed ? `${failed} of 25 calls refused: invalid_token. The instance they reached never issued it.` : "All 25 calls accepted. Each one reached the instance that knows its token."}
      </p>
      <div className={styles.row}>
        <button type="button" className="button soft" onClick={() => setSeed((s) => s + 1)}>Send another 25 clients</button>
      </div>
    </Exhibit>
  )
}
