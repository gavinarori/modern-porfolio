// The rules of my job scheduler, small enough to run in a browser.
// No timers and no DOM in here: call `step(ms)` and read the state.
//
// Kept from the real one: leader election on a 10 s lease, atomic claims in
// priority order, 2^n second backoff capped at 5 minutes, 3 attempts and then
// the dead-letter queue, and a reaper that frees jobs stuck in `queued`.
// Changed for watching: one job is claimed per tick instead of twenty.

import { rng } from "./random.ts"

export const rules = {
  tick: 500,
  leaseTtl: 10_000,
  claimsPerTick: 1,
  publishDelay: 200,
  maxAttempts: 3,
  backoffCap: 300_000,
  queuedTimeout: 30_000,
  reaperEvery: 30_000,
  restartAfter: 25_000,
}

export type JobStatus = "pending" | "queued" | "running" | "completed" | "dlq"

export type Job = {
  id: number
  priority: number
  status: JobStatus
  attempts: number
  /** Not due before this time. */
  scheduledAt: number
  queuedAt: number
  startedAt: number
  finishesAt: number
  poisoned: boolean
  /** How many executions were in flight at once. More than 1 would be a bug. */
  inFlight: number
}

export type Node = { name: string; up: boolean; downSince: number }
export type SimEvent = { at: number; text: string }

export const backoff = (attempts: number) => Math.min(2 ** attempts * 1000, rules.backoffCap)

export class SchedulerSim {
  now = 0
  nodes: Node[] = ["A", "B", "C"].map((name) => ({ name, up: true, downSince: 0 }))
  leader: number | null = 0
  leaseEndsAt = rules.leaseTtl
  jobs: Job[]
  events: SimEvent[] = []
  recovered = 0
  doubleClaims = 0

  private random: () => number
  private nextTick = 0
  private nextReap = rules.reaperEvery
  private messages: { job: number; arrivesAt: number; from: number }[] = []
  private failRate: number

  constructor(priorities: number[], { seed = 7, failRate = 0.05 } = {}) {
    this.random = rng(seed)
    this.failRate = failRate
    this.jobs = priorities.map((priority, id) => ({
      id, priority, status: "pending", attempts: 0, scheduledAt: 0,
      queuedAt: 0, startedAt: 0, finishesAt: 0, poisoned: false, inFlight: 0,
    }))
  }

  get done() {
    return this.jobs.every((j) => j.status === "completed" || j.status === "dlq")
  }

  count(status: JobStatus) {
    return this.jobs.reduce((total, j) => total + (j.status === status ? 1 : 0), 0)
  }

  get leaderIsUp() {
    return this.leader !== null && this.nodes[this.leader].up
  }

  crashLeader() {
    if (this.leader === null || !this.nodes[this.leader].up) return
    const node = this.nodes[this.leader]
    node.up = false
    node.downSince = this.now
    // Anything it had claimed but not yet published goes down with it.
    const lost = this.messages.filter((m) => m.from === this.leader).length
    this.messages = this.messages.filter((m) => m.from !== this.leader)
    this.log(`Scheduler ${node.name} crashed. Nobody can take over until its lease runs out${lost ? `, and ${lost} claimed job lost its wake-up message` : ""}.`)
  }

  /** The next jobs in line will fail every attempt. */
  poison(howMany: number) {
    const next = this.queue().filter((j) => !j.poisoned).slice(0, howMany)
    for (const job of next) job.poisoned = true
    if (next.length) this.log(`The next ${next.length} jobs will fail every time. Each gets ${rules.maxAttempts} attempts.`)
    return next.length
  }

  step(ms: number) {
    const end = this.now + ms
    while (this.now < end) {
      this.now = Math.min(this.now + 100, end)
      this.elect()
      this.deliver()
      this.execute()
      this.dispatch()
      this.reap()
    }
  }

  private log(text: string) {
    this.events.push({ at: this.now, text })
  }

  private queue() {
    return this.jobs
      .filter((j) => j.status === "pending" && j.scheduledAt <= this.now)
      .sort((a, b) => b.priority - a.priority || a.scheduledAt - b.scheduledAt || a.id - b.id)
  }

  private elect() {
    this.nodes.forEach((node, i) => {
      if (!node.up && i !== this.leader && this.now - node.downSince >= rules.restartAfter) {
        node.up = true
        this.log(`Scheduler ${node.name} is back, waiting as a standby.`)
      }
    })
    if (this.leaderIsUp) {
      this.leaseEndsAt = this.now + rules.leaseTtl
      return
    }
    if (this.now < this.leaseEndsAt) return
    const from = this.leader ?? 0
    const next = [1, 2, 3].map((k) => (from + k) % this.nodes.length).find((i) => this.nodes[i].up)
    if (next === undefined) return
    this.leader = next
    this.leaseEndsAt = this.now + rules.leaseTtl
    this.log(`Lease expired. Scheduler ${this.nodes[next].name} was elected and picked up where the last one stopped.`)
  }

  private dispatch() {
    if (this.now < this.nextTick) return
    this.nextTick = this.now + rules.tick
    if (!this.leaderIsUp) return
    for (const job of this.queue().slice(0, rules.claimsPerTick)) {
      job.status = "queued"
      job.queuedAt = this.now
      this.messages.push({ job: job.id, arrivesAt: this.now + rules.publishDelay, from: this.leader! })
    }
  }

  private deliver() {
    const ready = this.messages.filter((m) => m.arrivesAt <= this.now)
    if (!ready.length) return
    this.messages = this.messages.filter((m) => m.arrivesAt > this.now)
    for (const { job: id } of ready) {
      const job = this.jobs[id]
      if (job.status !== "queued") continue
      job.status = "running"
      job.startedAt = this.now
      job.finishesAt = this.now + 1200 + this.random() * 2400
      job.inFlight += 1
      if (job.inFlight > 1) this.doubleClaims += 1
    }
  }

  private execute() {
    for (const job of this.jobs) {
      if (job.status !== "running" || job.finishesAt > this.now) continue
      job.inFlight -= 1
      job.attempts += 1
      if (!job.poisoned && this.random() >= this.failRate) {
        job.status = "completed"
      } else if (job.attempts >= rules.maxAttempts) {
        job.status = "dlq"
        this.log(`Job ${job.id + 1} failed ${job.attempts} times and moved to the dead-letter queue.`)
      } else {
        job.status = "pending"
        job.scheduledAt = this.now + backoff(job.attempts)
      }
    }
  }

  private reap() {
    if (this.now < this.nextReap) return
    this.nextReap += rules.reaperEvery
    const stuck = this.jobs.filter(
      (j) => j.status === "queued" && this.now - j.queuedAt >= rules.queuedTimeout && !this.messages.some((m) => m.job === j.id),
    )
    for (const job of stuck) job.status = "pending"
    if (stuck.length) {
      this.recovered += stuck.length
      this.log(`The reaper found ${stuck.length === 1 ? "a job" : `${stuck.length} jobs`} stuck in the queue and put ${stuck.length === 1 ? "it" : "them"} back.`)
    }
  }
}
