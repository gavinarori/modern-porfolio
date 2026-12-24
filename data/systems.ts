export type SystemSlug =
  | "job-scheduler" | "websocket-gateway" | "mcp-server" | "ticketing" | "herd" | "analytics-pipeline"

export type System = {
  slug: SystemSlug
  name: string
  /** One sentence for lists. */
  line: string
  /** The single most convincing fact. */
  proof: string
  stack: string[]
  problem: string
  how: { title: string; text: string }[]
  checked: string[]
  givesUp: string[]
  /** Public pages, shown first on the case study. */
  links?: { label: string; url: string }[]
  source?: string
  docs?: string
  article?: string
  exhibit?: "scheduler" | "connections" | "routing" | "watermark"
}

export const systems: System[] = [
  {
    slug: "job-scheduler",
    name: "Job scheduler",
    line: "Runs work now, later or on a schedule. If the leader crashes, a standby takes over and carries on.",
    proof: "Tested against a real Mongo replica set: claims, retries, dead letters, recovery and cron.",
    stack: ["Go", "Kafka", "etcd", "MongoDB", "Docker", "Prometheus", "Grafana"],
    problem:
      "Something has to decide which job runs next. If one process decides, its crash stops everything. If several decide, two of them can pick the same job. I wanted the safety of several with the certainty of one.",
    how: [
      { title: "One leader at a time", text: "Scheduler instances campaign through etcd on a 10-second lease. A leader that loses its lease cancels its own dispatch loop, so it never keeps working on the belief that it still leads." },
      { title: "Claims that can't double up", text: "Each claim is one atomic update to one MongoDB document, highest priority first, then oldest. Even if two schedulers overlap during a handoff, they can't claim the same job." },
      { title: "Kafka only says “wake up”", text: "Mongo holds the truth. Kafka carries a small message with the job's ID, so losing or repeating a message never loses a job." },
      { title: "Failure has somewhere to go", text: "A failed job waits 2 seconds, then 4, then 8, up to five minutes. When it runs out of attempts it moves to a dead-letter queue. A reaper frees jobs stuck in the queue for 30 seconds or running for 5 minutes." },
      { title: "Slow work can't hold up fast work", text: "Every job type has its own topic and consumer group, and KEDA adds workers as that type's backlog grows." },
    ],
    checked: [
      "Integration tests start a real Mongo replica set and cover idempotency, concurrent claims, retries, the dead-letter queue, reaper recovery and cron.",
      "A load-test tool submits jobs at a set rate, follows each one to the end, and reports p50, p95 and p99.",
      "Metrics and health checks sit on their own port, so a scraping problem can't touch the job API.",
    ],
    givesUp: [
      "Delivery is at least once. If the reaper takes a job back while its first run is still going, it can run twice, so handlers have to be idempotent.",
      "One leader does all the dispatching. Extra schedulers buy failover, not speed.",
      "The API has no authentication. It's meant to sit behind a gateway.",
    ],
    source: "https://github.com/gavinarori/high-scale-job-scheduler",
    docs: "job-scheduler",
    exhibit: "scheduler",
  },
  {
    slug: "websocket-gateway",
    name: "WebSocket gateway",
    line: "I wrote the protocol by hand to find out what one open connection really costs.",
    proof: "About 12.5 KB per connection, measured at 500 and at 4,000. Two buffers cost more than two goroutines.",
    stack: ["Go", "RFC 6455", "Load testing"],
    problem:
      "Chat-style products hold huge numbers of connections open while almost nothing happens on them. A library hides what each one costs, so I wrote the protocol from scratch and measured it.",
    how: [
      { title: "The whole protocol, by hand", text: "Handshake, frame masking, ping and pong, close frames, and taking the raw connection over from Go's HTTP server." },
      { title: "One owner, no locks", text: "A single goroutine owns the list of clients. Everything else talks to it through channels, with one goroutine reading and one writing per connection." },
      { title: "Load in steps", text: "A load generator opens connections in batches while a stats endpoint reports live goroutines and memory." },
    ],
    checked: [
      "500 connections used 6.1 MB, and 4,000 used 49.8 MB: about 12.3 to 12.7 KB each.",
      "The goroutine count was exactly 4 + 2n, so 4,000 connections meant 8,004 goroutines.",
      "The default 4 KB read and write buffers outweighed the goroutines.",
      "At about 4,096 connections the operating system said “too many open files”, right where its limit was.",
    ],
    givesUp: [
      "It's a measuring instrument. For production I'd start from a well-tested library.",
      "The numbers stop at one machine's file limit. Going further means tuning the kernel and splitting the work across nodes.",
    ],
    article: "websocket-architecture-for-high-scale-systems",
    exhibit: "connections",
  },
  {
    slug: "mcp-server",
    name: "MCP server",
    line: "Real sign-in, safe retries, and three instances behind a proxy, tested with 25 requests at once.",
    proof: "A 25-request burst passed, forged tokens were refused, and testing exposed two real bugs, both fixed.",
    stack: ["TypeScript", "OAuth 2.1", "PKCE", "MCP"],
    problem:
      "Every starter guide shows one MCP server, one client and one conversation. I wanted to know what breaks when 25 people arrive at once, a process restarts, or one server isn't enough.",
    how: [
      { title: "State split from the server", text: "Recent turns belong to a fast store and full history to a durable one, each behind a small interface. Put Redis and Postgres behind those, and any server process can be replaced." },
      { title: "Real sign-in", text: "OAuth 2.1 with PKCE and dynamic client registration. Apps register once, people sign in once, and every call carries a token." },
      { title: "Retries that don't repeat", text: "Each write carries an idempotency key, so a client that times out and tries again doesn't write the same turn twice." },
    ],
    checked: [
      "Three instances behind a reverse proxy took a burst of 25 concurrent requests.",
      "A conversation carried on across several calls. A request without a token and one with a forged token were both refused.",
      "Testing found two bugs: transport sessions were being recreated on every request, and tokens were being sent to instances that had never seen them.",
    ],
    givesUp: [
      "The session, history and token stores are still in memory, so a restart clears them. Redis and Postgres are the next step.",
      "Until tokens are shared, the proxy keeps each client on one instance.",
      "The sign-in step approves a demo user on its own. A real login screen comes before real users.",
    ],
    article: "mcp-system-design-and-architecture",
    exhibit: "routing",
  },
  {
    slug: "ticketing",
    name: "Ticketing backend",
    line: "A fair queue, seats held on a timer, and a database that refuses to sell one twice.",
    proof: "25 endpoints. Row locks and CHECK constraints stop overselling even if the application code is wrong.",
    stack: ["Go", "PostgreSQL", "Redis", "JWT"],
    problem:
      "When a popular event opens, thousands of people want the same few seats in the same minute. The system has to be fair about who gets in, and it can never sell one seat twice.",
    how: [
      { title: "A queue nobody can skip", text: "Joining the waiting room is an API call. Getting out of it isn't: only a background worker admits people, so there's no route to jump ahead." },
      { title: "Holds that let go", text: "A chosen seat is held in Redis with a time limit. If checkout stalls, the seat goes back on sale." },
      { title: "The database has the last word", text: "Row locks and CHECK constraints in Postgres prevent overselling, whatever the application layer does." },
      { title: "Emails that can't block money", text: "The confirmation email is saved in the same transaction that marks the order paid. A failing email provider can't delay or undo a payment." },
      { title: "Tenants from the token", text: "Which organisation you belong to is read from your signed token, never from a header you could change." },
    ],
    checked: [
      "The full path from authorising a payment to a paid order can be tested locally, with payments in mock mode and webhook signatures still verified.",
    ],
    givesUp: [
      "Seat holds in Redis can briefly disagree with Postgres. A hold that times out is a better failure than a seat sold twice.",
      "Payments have only run in mock mode, not against live Stripe.",
    ],
    source: "https://github.com/gavinarori/ticketing-backend",
    docs: "ticketing",
  },
  {
    slug: "herd",
    name: "Herd",
    line: "Livestock management for farms. I designed and built it alone, and 11 farmers use it today.",
    proof: "Live in production with 11 active farmers.",
    stack: ["Next.js", "Node.js", "PostgreSQL", "Docker", "GitHub Actions"],
    problem:
      "Small and mid-size farms had no single place for animal records, health, breeding and the people doing the work. Herd puts them together, with each farm's data kept apart.",
    how: [
      { title: "Four roles, many farms", text: "Admins, managers, vets and workers each see what their role allows, and an organisation can run several farms." },
      { title: "A full record for every animal", text: "RFID tags, lineage, weight history and health status, with bulk import from a spreadsheet file." },
      { title: "Early warnings", text: "Health and breeding events are monitored, and unusual ones raise an alert." },
    ],
    checked: [
      "Jest and Cypress tests run in a GitHub Actions pipeline.",
      "Structured logs and health checks run in production. They felt like extra work until the first live problem needed finding.",
    ],
    givesUp: [
      "Access control and tenancy came before features, which slowed the start. Every feature since has fitted inside that boundary.",
    ],
    links: [
      { label: "Visit the Herd website", url: "https://herd-official-website.vercel.app/" },
      { label: "Open the app", url: "https://livestock-mangement-system.vercel.app/" },
    ],
  },
  {
    slug: "analytics-pipeline",
    name: "Analytics pipeline",
    line: "The same clicks counted twice: once fast enough to catch fraud, once carefully enough to trust.",
    proof: "A live layer for ten-second fraud bursts, and a nightly job that recounts every raw event.",
    stack: ["Kafka", "Spark", "Scala", "Python", "Thrift", "Parquet"],
    problem:
      "Fraud has to be caught in seconds. Revenue has to be right. A system tuned for one is slightly wrong at the other, so this one runs both and says which answer you're getting.",
    how: [
      { title: "The fast layer", text: "Spark Streaming groups events into short windows and flags a burst of activity from one user within ten seconds." },
      { title: "The exact layer", text: "Every night a batch job rereads the day's raw events from Parquet and recomputes the totals with no cut-off for late data." },
      { title: "One contract, two languages", text: "Python and Scala generate their code from the same Thrift file, so a renamed field can't slip through unnoticed." },
    ],
    checked: [
      "The event producer sends bursts from a single user on purpose, so the fraud check has something real to catch.",
    ],
    givesUp: [
      "Two paths compute overlapping numbers, and both need maintaining.",
      "It runs locally on one Kafka broker, and results are read from Parquet files, not a warehouse.",
    ],
    article: "distributed-data-pipeline-with-spark-and-kafka",
    exhibit: "watermark",
  },
]

export const system = (slug: string) => systems.find((s) => s.slug === slug)
