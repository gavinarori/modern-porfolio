"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import type { Layer } from "@/data/layers"
import { plates } from "./plates"
import styles from "./layers.module.css"

// Scroll distances, in screens.
const OPENING = 1.75 // the photo leaves the phone, turns into Sitecraft and comes apart
const EACH = 0.72 // time spent on every layer
const NAV = 56

// The angle the stack rests at.
const TILT = 54
const SPIN = 38
// Where the glass is inside the phone picture, as parts of its width and height.
const GLASS = { x: 0.30106, y: 0.39346, w: 0.39738, h: 0.54014, corner: 0.02918 }
const rad = Math.PI / 180
const [COS_X, SIN_X, COS_Z, SIN_Z] = [Math.cos(TILT * rad), Math.sin(TILT * rad), Math.cos(SPIN * rad), Math.sin(SPIN * rad)]

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => t * t * (3 - 2 * t)
const part = (v: number, from: number, to: number) => smooth(clamp((v - from) / (to - from)))

/** The opening scene. A photo lifts off a phone, becomes a finished interface, then comes apart into the layers that hold it up. */
export function Layers({ layers, children }: { layers: Layer[]; children: ReactNode }) {
  const section = useRef<HTMLElement>(null)
  const words = useRef<HTMLDivElement>(null)
  const phone = useRef<HTMLDivElement>(null)
  const photo = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const model = useRef<HTMLDivElement>(null)
  const plateRefs = useRef<(HTMLDivElement | null)[]>([])
  const [active, setActive] = useState(0)
  const count = layers.length

  const goTo = useCallback((i: number) => {
    const el = section.current
    if (!el) return
    const top = el.getBoundingClientRect().top + scrollY
    scrollTo({ top: top + (OPENING + i * EACH + EACH * 0.3) * innerHeight, behavior: "smooth" })
  }, [])

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const el = section.current!
    let frame = 0
    let shown = -1
    let start = 0
    let size = { w: 0, h: 0, plateW: 0, plateH: 0, glassW: 0, glassH: 0, glassX: 0, glassY: 0, corner: 0, radius: 0 }

    const measure = () => {
      const m = model.current!
      const f = phone.current!
      size = {
        w: innerWidth, h: innerHeight, plateW: m.offsetWidth, plateH: m.offsetHeight,
        glassW: f.offsetWidth * GLASS.w,
        glassH: f.offsetHeight * GLASS.h,
        glassX: f.offsetWidth * (GLASS.x + GLASS.w / 2 - 0.5),
        glassY: f.offsetParent!.getBoundingClientRect().top - section.current!.firstElementChild!.getBoundingClientRect().top + f.offsetTop + f.offsetHeight * (GLASS.y + GLASS.h / 2),
        corner: f.offsetWidth * GLASS.corner,
        radius: parseFloat(getComputedStyle(plateRefs.current[0]!).borderRadius),
      }
      shown = -1
      wake()
    }

    const draw = (v: number) => {
      const narrow = size.w < 900
      const rise = part(v, 0, 0.74)
      const reveal = part(v, 0.44, 0.9)
      const turn = part(v, 0.8, OPENING)
      const spread = part(v, 1.06, OPENING + 0.1)

      // Hold on each layer, then move down to the next one.
      const raw = clamp((v - OPENING) / EACH, 0, count - 1)
      const step = Math.min(Math.floor(raw), count - 1)
      const depth = step + part(raw - step, 0.62, 1)

      // Fit the tilted stack to the room it has: beside the text on wide screens, above it on narrow ones.
      const { plateW, plateH } = size
      const gap = plateW * (narrow ? 0.13 : 0.155)
      const wide = plateW * COS_Z + plateH * SIN_Z
      const tall = (plateW * SIN_Z + plateH * COS_Z) * COS_X
      const fall = gap * SIN_X
      const roomTop = NAV + (narrow ? 4 : 20)
      const roomEnd = narrow ? size.h * 0.55 : size.h - 28
      const scale = Math.min(0.86, (size.w * (narrow ? 0.86 : 0.53)) / wide, (roomEnd - roomTop) / (tall + fall * (count - 1)))
      const x = narrow ? 0 : size.w * 0.215
      // The current plate stays put while the ones below it rise, so keep what's left centred.
      const restY = (roomTop + roomEnd) / 2 - size.h / 2 - (fall * scale * (count - 1 - depth)) / 2
      // The photo starts exactly over the glass of the phone, cropped to its shape, and opens out to full size.
      const fit = size.glassH / plateH
      const y = mix(mix(size.glassY - size.h / 2, size.h * 0.02, rise), restY, turn)
      const grown = mix(fit, 1, rise)
      model.current!.style.transform =
        `translate3d(${mix(size.glassX, 0, rise) + x * turn}px, ${y}px, 0) scale(${mix(grown, scale, turn)}) rotateX(${TILT * turn}deg) rotateZ(${-SPIN * turn}deg)`
      const top = plateRefs.current[0]!
      const crop = ((1 - size.glassW / fit / plateW) / 2) * (1 - rise)
      top.style.clipPath = rise < 1 ? `inset(0 ${crop * 100}% round ${mix(size.corner / fit, size.radius, rise)}px)` : "none"
      top.style.setProperty("--shadow", String(part(v, 0.74, 1.1)))
      photo.current!.style.opacity = String(1 - reveal)
      photo.current!.style.visibility = reveal > 0.995 ? "hidden" : "visible"

      // Until the page moves, the photo is part of the phone picture. After that the two come apart.
      const f = phone.current!
      f.toggleAttribute("data-empty", v > 0.002)
      model.current!.style.visibility = v > 0.002 ? "visible" : "hidden"
      // The empty phone stays hidden behind the photo while the hand slides away to the right.
      const bodyW = size.glassW * 1.045
      const bodyH = size.glassH * 1.06
      const away = part(v, 0.03, 0.4)
      const small = mix(1, Math.min(1, (plateH * grown * 0.94) / bodyH), away)
      const slide = Math.max(0, (plateW * grown * (1 - 2 * crop) - bodyW * small) / 2) * away
      f.style.transform = `translate3d(${slide}px, ${y + size.h / 2 - size.glassY}px, 0) scale(${small})`
      f.style.opacity = String(1 - part(v, 0.24, 0.66))
      f.style.visibility = v > 0.7 ? "hidden" : "visible"

      plateRefs.current.forEach((p, i) => {
        if (!p) return
        const above = clamp(depth - i) // 0 while at or under the current layer, 1 once passed
        p.style.transform = `translateZ(${(depth - i) * gap * spread + above * gap * 0.7 * spread - i * 0.6}px)`
        p.style.opacity = String(i === 0 ? 1 - above : spread < 0.02 ? 0 : 1 - above)
        p.style.visibility = above > 0.995 ? "hidden" : "visible"
      })

      const gone = part(v, 0.06, 0.46)
      words.current!.style.opacity = String(1 - gone)
      words.current!.style.transform = `translateY(${-46 * gone}px)`
      words.current!.style.visibility = gone > 0.99 ? "hidden" : "visible"
      const ready = part(v, OPENING - 0.27, OPENING)
      panel.current!.style.opacity = String(ready)
      panel.current!.style.visibility = ready < 0.01 ? "hidden" : "visible"
      setActive(Math.round(depth))
    }

    const loop = (time: number) => {
      const target = clamp(-el.getBoundingClientRect().top / size.h, 0, el.offsetHeight / size.h - 1)
      const dt = start ? Math.min(64, time - start) : 16
      start = time
      // Follow the scroll with a little weight, so a mouse wheel feels as smooth as a trackpad.
      const next = shown < 0 ? target : shown + (target - shown) * (1 - Math.exp(-dt / 70))
      const settled = Math.abs(target - next) < 0.0004
      shown = settled ? target : next
      draw(shown)
      frame = settled ? 0 : requestAnimationFrame(loop)
      if (settled) start = 0
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(loop)
    }

    measure()
    addEventListener("scroll", wake, { passive: true })
    addEventListener("resize", measure)
    document.fonts?.ready.then(measure)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener("scroll", wake)
      removeEventListener("resize", measure)
    }
  }, [count])

  return (
    <section ref={section} className={styles.scene} style={{ "--screens": OPENING + EACH * count + 1 } as React.CSSProperties}>
      <div className={styles.stage}>
        <div className={styles.open}>
          <div ref={words} className={styles.words}>{children}</div>
          <div ref={phone} className={styles.phone}>
            <Image className={styles.on} src="/hero/phone-on.webp" alt="A hand holding a phone. On its screen, Gavin Arori at a desk with a laptop." fill preload quality={90} sizes="max(106vw, min(204vw, 150vh))" />
            <Image className={styles.off} src="/hero/phone-off.webp" alt="" fill loading="eager" quality={90} sizes="max(106vw, min(204vw, 150vh))" />
          </div>
        </div>

        <div className={styles.space} aria-hidden>
          <div ref={model} className={styles.model}>
            {layers.map((layer, i) => {
              const Art = plates[layer.id]
              return (
                <div key={layer.id} ref={(p) => { plateRefs.current[i] = p }} className={styles.plate} data-top={i === 0 || undefined} data-active={i === active || undefined}>
                  {Art ? <Art /> : (
                    <>
                      <Image src="/sitecraft/sepia-room.webp" alt="" fill loading="eager" sizes="(max-width: 900px) 92vw, 1080px" />
                      <div ref={photo} className={styles.photo}><Image src="/hero/photo.webp" alt="" fill loading="eager" quality={90} sizes="(max-width: 900px) 92vw, 1080px" /></div>
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div ref={panel} className={styles.panel}>
          <h2 className="hidden">What I do, layer by layer</h2>
          <ul>
            {layers.map((layer, i) => (
              <li key={layer.id} data-active={i === active || undefined}>
                <h3><button type="button" onClick={() => goTo(i)} aria-current={i === active ? "step" : undefined}>{layer.name}</button></h3>
                <div className={styles.detail}>
                  <div>
                    <p>{layer.text}</p>
                    <p className={styles.skills}>{layer.skills.join(", ")}</p>
                    <Link href={layer.href} className="link" onFocus={() => i !== active && goTo(i)}>{layer.proof}</Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
