import { ViewTransition, type ReactNode } from "react"

/** Pages arrive gently: the old one fades, the new one settles into place. */
export default function Template({ children }: { children: ReactNode }) {
  return <ViewTransition enter="page" exit="page" default="none"><div>{children}</div></ViewTransition>
}
