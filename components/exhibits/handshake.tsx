"use client"

import { useEffect, useState } from "react"
import { acceptKey, clientFrame, GUID } from "@/lib/sims"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"
import sims from "./sims.module.css"

const hex = (n: number) => n.toString(16).padStart(2, "0")
const random = (count: number) => [...crypto.getRandomValues(new Uint8Array(count))]

export function Handshake() {
  // Starts from the worked example in RFC 6455.
  const [key, setKey] = useState("dGhlIHNhbXBsZSBub25jZQ==")
  const [accept, setAccept] = useState("s3pPLMBiTxaQ9kYGzzhZRbK+xOo=")
  const [text, setText] = useState("Hello")
  const [mask, setMask] = useState([0x37, 0xfa, 0x21, 0x3d])
  const frame = clientFrame(text, mask)

  useEffect(() => {
    let current = true
    acceptKey(key).then((v) => current && setAccept(v), () => {})
    return () => { current = false }
  }, [key])

  const cells = [
    ...frame.head.map((b, i) => ({ b, kind: "head", under: i ? `${frame.plain.length} long` : "text" })),
    ...frame.mask.map((b) => ({ b, kind: "mask", under: "mask" })),
    ...frame.masked.map((b, i) => ({ b, kind: "body", under: frame.plain[i] > 32 && frame.plain[i] < 127 ? String.fromCharCode(frame.plain[i]) : hex(frame.plain[i]) })),
  ]

  return (
    <Exhibit title="Shake hands, then send a frame" note="Both parts are the real calculation from RFC 6455, done in your browser. The first values you see are the standard’s own worked example.">
      <div className={sims.steps}>
        <div>
          <p className={sims.label}>The browser sends a random key</p>
          <p className={sims.code}>{key}</p>
        </div>
        <div>
          <p className={sims.label}>The server adds a fixed ID, hashes it with SHA-1 and replies</p>
          <p className={sims.code}>{accept}</p>
        </div>
      </div>
      <div className={styles.row}>
        <button type="button" className="button soft" onClick={() => setKey(btoa(String.fromCharCode(...random(16))))}>Try a new key</button>
      </div>
      <p className={sims.aside}>The fixed ID is the same for every server on earth: <span className={sims.code}>{GUID}</span></p>

      <label className={sims.write}>
        <span className={sims.label}>Now send a message</span>
        <input value={text} maxLength={14} onChange={(e) => setText(e.target.value)} />
      </label>
      <ul className={sims.bytes} aria-label={`Frame: ${cells.map((c) => hex(c.b)).join(" ")}`}>
        {cells.map((c, i) => <li key={i} data-kind={c.kind} aria-hidden><b>{hex(c.b)}</b><span>{c.under}</span></li>)}
      </ul>
      <p className={styles.verdict}>Every letter is combined with one byte of the mask before it leaves. The server undoes it with the same four bytes.</p>
      <div className={styles.row}><button type="button" className="button soft" onClick={() => setMask(random(4))}>Change the mask</button></div>
    </Exhibit>
  )
}
