export type Theme = "light" | "dark"

/** Runs before the page paints, so nobody sees the wrong theme flash by. */
export const themeScript = `(function(){var d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)"),r=function(){try{return localStorage.getItem("theme")}catch(e){return null}},s=function(){var t=r();d.dataset.theme=t==="light"||t==="dark"?t:m.matches?"dark":"light"};s();m.addEventListener("change",s)})()`

export const currentTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light")

/** Switches theme, opening out from a point on the screen where the browser can. */
export function setTheme(theme: Theme, from?: { x: number; y: number }) {
  const root = document.documentElement
  const apply = () => {
    root.dataset.theme = theme
    try {
      localStorage.setItem("theme", theme)
    } catch {
      // Private windows can refuse storage. The switch still works for this visit.
    }
    dispatchEvent(new CustomEvent("themechange", { detail: theme }))
  }
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
  if (!from || calm || !document.startViewTransition) return apply()
  root.style.setProperty("--sx", `${from.x}px`)
  root.style.setProperty("--sy", `${from.y}px`)
  root.style.setProperty("--sr", `${Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y))}px`)
  root.dataset.switching = ""
  document.startViewTransition(apply).finished.finally(() => delete root.dataset.switching)
}
