"use client"

import { useRef, useState } from "react"
import styles from "./enlarge.module.css"
import { Icon } from "./reader/icons"

/** Opens the diagram beside it at full size. */
export function Enlarge({ width, label }: { width: number; label: string }) {
  const button = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [svg, setSvg] = useState("")
  const [zoom, setZoom] = useState(1)

  return (
    <>
      <button
        ref={button} type="button" className={styles.open} aria-label={`Enlarge. ${label}`}
        onClick={() => {
          setSvg(button.current!.closest("figure")!.querySelector("svg")!.outerHTML)
          setZoom(Math.max(0.6, Math.min(1.6, (innerWidth - 80) / width)))
          dialog.current!.showModal()
        }}
      ><Icon name="grow" size={18} /></button>
      <dialog ref={dialog} className={styles.dialog} aria-label={label} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <div className={styles.bar}>
          <button type="button" onClick={() => setZoom((z) => Math.max(0.4, z / 1.25))} aria-label="Smaller">−</button>
          <button type="button" onClick={() => setZoom((z) => Math.min(3, z * 1.25))} aria-label="Larger">+</button>
          <button type="button" onClick={() => dialog.current!.close()} aria-label="Close"><Icon name="close" size={18} /></button>
        </div>
        <div className={styles.view}>
          <div className={`diagram ${styles.canvas}`} style={{ width: width * zoom }} dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
      </dialog>
    </>
  )
}
