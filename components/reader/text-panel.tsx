"use client"

import { defaults, faces, pages, ranges, type Face, type Page, type Range, type Reading } from "@/lib/reading"
import styles from "./text-panel.module.css"

export function TextPanel({ value, onChange }: { value: Reading; onChange: (next: Reading) => void }) {
  const set = <K extends keyof Reading>(key: K, v: Reading[K]) => onChange({ ...value, [key]: v })
  const changed = JSON.stringify(value) !== JSON.stringify(defaults)
  return (
    <div className={styles.panel}>
      <fieldset className={styles.faces}>
        <legend>Typeface</legend>
        {(Object.keys(faces) as Face[]).map((f) => (
          <label key={f}>
            <input type="radio" name="face" className="hidden" checked={value.face === f} onChange={() => set("face", f)} />
            <span className={styles.sample} style={{ fontFamily: faces[f].stack }}>Ag</span>
            <span>{faces[f].name}</span>
          </label>
        ))}
      </fieldset>
      <div className={styles.ranges}>
        {(Object.keys(ranges) as Range[]).map((k) => (
          <label key={k} className={k === "width" ? styles.wide : undefined}>
            <span>{ranges[k].label}</span><output>{ranges[k].show(value[k])}</output>
            <input type="range" min={ranges[k].min} max={ranges[k].max} step={ranges[k].step} value={value[k]} aria-valuetext={ranges[k].show(value[k])} onChange={(e) => set(k, Number(e.target.value))} />
          </label>
        ))}
      </div>
      <fieldset className={styles.pages}>
        <legend>Page</legend>
        {(Object.keys(pages) as Page[]).map((p) => (
          <label key={p} data-look={p}>
            <input type="radio" name="page" className="hidden" checked={value.page === p} onChange={() => set("page", p)} />
            <span>{pages[p]}</span>
          </label>
        ))}
      </fieldset>
      <div className={styles.switches}>
        <label><span>Straight right edge</span><input type="checkbox" role="switch" checked={value.justify} onChange={(e) => set("justify", e.target.checked)} /></label>
        <label><span>Indent paragraphs, like a book</span><input type="checkbox" role="switch" checked={value.indent} onChange={(e) => set("indent", e.target.checked)} /></label>
      </div>
      <button type="button" className={styles.reset} disabled={!changed} onClick={() => onChange(defaults)}>Back to the original</button>
    </div>
  )
}
