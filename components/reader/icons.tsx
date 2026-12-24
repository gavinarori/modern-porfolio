const paths = {
  text: "M3 18 8.2 5h.6L14 18M5 13.4h7M15.4 18l3-7.4h.5L22 18M16.4 15.6h4.6",
  listen: "M4 13v-1.4a8 8 0 0 1 16 0V13M4 13.5h2.4V19H5.4A1.4 1.4 0 0 1 4 17.6zM20 13.5h-2.4V19h1A1.4 1.4 0 0 0 20 17.6z",
  pause: "M8.5 5.5v13M15.5 5.5v13",
  play: "M8 5.2v13.6L18.8 12z",
  focus: "M8 4.5H4.5V8M16 4.5h3.5V8M8 19.5H4.5V16M16 19.5h3.5V16M8 12h8",
  map: "M4 6h16M4 10h11M4 14h16M4 18h7",
  close: "M6 6l12 12M18 6 6 18",
  next: "M6 6l7 6-7 6zM17.5 6v12",
  back: "M18 6l-7 6 7 6zM6.5 6v12",
  search: "M16.2 16.2 21 21M18.2 10.7a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0z",
  grow: "M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7",
} as const

export function Icon({ name, size = 22 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
