import assert from "node:assert/strict"
import { test } from "node:test"
import { SchedulerSim, backoff, rules } from "../lib/scheduler-sim.ts"

const run = (sim: SchedulerSim, limit = 600_000) => {
  while (!sim.done && sim.now < limit) sim.step(500)
}
const jobs = (n: number) => Array.from({ length: n }, (_, i) => i % 4)

test("every job ends completed or dead-lettered, with no double claims", () => {
  for (let seed = 1; seed <= 50; seed++) {
    const sim = new SchedulerSim(jobs(120), { seed, failRate: 0.2 })
    run(sim)
    assert.ok(sim.done)
    assert.equal(sim.count("completed") + sim.count("dlq"), 120)
    assert.equal(sim.doubleClaims, 0)
  }
})

test("a crashed leader stops dispatch until its lease expires", () => {
  const sim = new SchedulerSim(jobs(200), { failRate: 0 })
  sim.step(5_000)
  sim.crashLeader()
  sim.step(4_000)
  const settled = sim.count("completed")
  sim.step(4_000)
  assert.equal(sim.leader, 0)
  assert.equal(sim.count("completed"), settled)
  sim.step(4_000)
  assert.equal(sim.leader, 1)
  run(sim)
  assert.equal(sim.count("completed"), 200)
  assert.equal(sim.doubleClaims, 0)
})

test("a job claimed just before a crash is recovered by the reaper", () => {
  const sim = new SchedulerSim(jobs(60), { failRate: 0 })
  sim.step(5_100)
  assert.equal(sim.count("queued"), 1)
  sim.crashLeader()
  run(sim)
  assert.equal(sim.recovered, 1)
  assert.equal(sim.count("completed"), 60)
})

test("poisoned jobs get three attempts, then the dead-letter queue", () => {
  const sim = new SchedulerSim(jobs(40), { failRate: 0 })
  assert.equal(sim.poison(5), 5)
  run(sim)
  assert.equal(sim.count("dlq"), 5)
  assert.ok(sim.jobs.filter((j) => j.poisoned).every((j) => j.attempts === rules.maxAttempts))
})

test("backoff doubles and is capped at five minutes", () => {
  assert.deepEqual([1, 2, 3].map(backoff), [2000, 4000, 8000])
  assert.equal(backoff(20), 300_000)
})

test("the highest priority is claimed first", () => {
  const sim = new SchedulerSim([0, 3, 1, 2], { failRate: 0 })
  sim.step(100)
  assert.equal(sim.jobs[1].status, "queued")
})
