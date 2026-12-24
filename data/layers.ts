// The layers in the opening scene, from what people see down to what runs it.
export type Layer = { id: string; name: string; text: string; skills: string[]; href: string; proof: string }

export const layers: Layer[] = [
  {
    id: "interface", name: "Interface",
    text: "The part people touch. Layout, type and motion that feel right. I founded Sitecraft to hold myself to that standard.",
    skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Motion"],
    href: "/sitecraft", proof: "See Sitecraft",
  },
  {
    id: "access", name: "Access",
    text: "The part that checks who’s asking. My MCP server took a burst of 25 requests across three instances, and refused a forged token.",
    skills: ["OAuth 2.1", "PKCE", "JWT", "Role-based access"],
    href: "/work/mcp-server", proof: "See the MCP server",
  },
  {
    id: "connections", name: "Connections",
    text: "The part that stays on the line. I wrote the WebSocket protocol by hand to learn what an open connection costs. About 12.5 KB.",
    skills: ["Go", "WebSockets", "Load testing"],
    href: "/work/websocket-gateway", proof: "See the gateway",
  },
  {
    id: "jobs", name: "Jobs",
    text: "The part that keeps its promises. When my scheduler’s leader crashes, a standby takes over and the work carries on.",
    skills: ["Kafka", "etcd", "Retries", "Dead-letter queues", "Cron"],
    href: "/work/job-scheduler", proof: "See the scheduler",
  },
  {
    id: "data", name: "Data",
    text: "The part that can’t be wrong. In my ticketing backend, the database itself refuses to sell a seat twice, even if the code above it has a bug.",
    skills: ["PostgreSQL", "Redis", "MongoDB", "Spark"],
    href: "/work/ticketing", proof: "See the ticketing backend",
  },
  {
    id: "operations", name: "Operations",
    text: "The part nobody should notice. Tests, pipelines, logs and health checks keep Herd live for 11 active farmers.",
    skills: ["Docker", "Kubernetes", "AWS", "GitHub Actions", "Prometheus"],
    href: "/work/herd", proof: "See Herd",
  },
]
