// The rules behind the simulations in the articles. No drawing here, so they can be tested.

/* WebSocket: the handshake and frames, exactly as RFC 6455 defines them */

export const GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"

export async function acceptKey(key: string) {
  const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(key + GUID))
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
}

export const xor = (bytes: number[], mask: number[]) => bytes.map((b, i) => b ^ mask[i % 4])

/** A short text message from a browser, byte by byte. */
export function clientFrame(text: string, mask: number[]) {
  const payload = [...new TextEncoder().encode(text)].slice(0, 125)
  return { head: [0x81, 0x80 | payload.length], mask, plain: payload, masked: xor(payload, mask) }
}

/* WebSocket: how many connections one machine can hold */

export type Tuning = { memory: number; pooled: boolean; kernel: boolean; files: boolean }

/** Kilobytes for one connection, and how many fit. */
export function capacity({ memory, pooled, kernel, files }: Tuning) {
  const app = pooled ? 6.5 : 12.5 // 4 KB of stacks, 0.5 KB of bookkeeping, and 8 or 2 KB of buffers
  const sockets = kernel ? 8 : 32 // 16 KB each way by default, 4 KB each way once tuned
  const fits = Math.floor((memory * 1_000_000) / (app + sockets))
  const limit = files ? Infinity : 4096
  return { app, sockets, holds: Math.min(fits, limit), stoppedBy: fits < limit ? ("memory" as const) : ("files" as const) }
}

/* Short codes: asking a database against carrying your own signature */

export const PER_SERVER = 200
export const DATABASE = 3000
export const asking = (servers: number, up: boolean) => (up ? Math.min(servers * PER_SERVER, DATABASE) : 0)
export const signing = (servers: number) => servers * PER_SERVER

/** A server's number: its counter, then its own ID in the last six bits. */
export const compose = (server: number, counter: number) => counter * 64 + server
export const bits = (n: number, width: number) => n.toString(2).padStart(width, "0").slice(-width)

/* Short codes: what a crash does to a counter kept in memory */

export type Policy = "memory" | "resume" | "skip"
export const SAVE_EVERY = 10
export type Counter = { next: number; saved: number; issued: number[] }
export const freshCounter: Counter = { next: 0, saved: 0, issued: [] }

export function issue(c: Counter, count: number): Counter {
  const issued = [...c.issued]
  let { next, saved } = c
  for (let i = 0; i < count; i++) {
    issued.push(next++)
    if (next % SAVE_EVERY === 0) saved = next
  }
  return { next, saved, issued }
}

/** Where the counter starts again. Only skipping a whole interval is sure to clear everything already used. */
export function crash(c: Counter, policy: Policy): Counter {
  const next = policy === "memory" ? 0 : policy === "resume" ? c.saved : c.saved + SAVE_EVERY
  return { ...c, next, saved: policy === "memory" ? 0 : next }
}

export const repeats = (issued: number[]) => issued.length - new Set(issued).size

/* Pipeline: a sliding window */

export const inWindow = (times: number[], now: number, span: number) => times.filter((t) => t > now - span && t <= now).length

/* Pipeline: what each side does when an event changes shape */

export type Change = "none" | "rename" | "drop"
export function deliver(format: "json" | "thrift", change: Change) {
  const event: Record<string, string | number> = { eventId: "e-1042", userId: "u-77", price: 49.99 }
  if (change === "rename") {
    event.amount = event.price
    delete event.price
  }
  if (change === "drop") delete event.userId
  if (format === "thrift" && change === "rename") return { sent: event, stopped: "Event has no field called “amount”. The producer doesn’t build." }
  if (format === "thrift" && change === "drop") return { sent: event, stopped: "“userId” is required and isn’t set. The producer refuses to send it." }
  return { sent: event, got: { eventId: event.eventId, userId: event.userId ?? null, price: event.price ?? null } }
}

/* MCP: a write that can be repeated safely */

export type Turn = { key: string; text: string }
export function appendTurn(history: Turn[], turn: Turn, guard: boolean): { history: Turn[]; wrote: boolean } {
  if (guard && history.some((t) => t.key === turn.key)) return { history, wrote: false }
  return { history: [...history, turn], wrote: true }
}

/* MCP: one registration for the app, or one for every person */

export const REGISTRATIONS_AN_HOUR = 20
export const signIns = (people: number, once: boolean) => {
  const registrations = once ? 1 : people
  const refused = Math.max(0, registrations - REGISTRATIONS_AN_HOUR)
  return { registrations: registrations - refused, refused, in: people - refused }
}
