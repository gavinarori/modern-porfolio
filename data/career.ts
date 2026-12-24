import type { SystemSlug } from "./systems.ts"

export const jobs = [
  {
    company: "AdZetu",
    what: "Digital advertising platform, remote",
    role: "Software Developer",
    dates: "May 2025 to now",
    points: [
      "Own features from design discussion to release, on a platform whose whole backend runs on Supabase and serves several ad campaigns at once.",
      "Connect third-party APIs and backend services to the ad-delivery workflow, which made delivery more reliable.",
      "Work with backend engineers on service boundaries as the platform grows, and raise code quality through refactors and reviews.",
    ],
  },
  {
    company: "Patient Xpress",
    what: "Healthcare platform, remote",
    role: "Frontend Developer",
    dates: "March to June 2025",
    points: [
      "Built HIPAA-aware clinical screens for admins, doctors and patients, each with access limited to their role.",
    ],
  },
  {
    company: "Adamur",
    what: "Remote",
    role: "Full-Stack Developer (Delegate)",
    dates: "September 2024 to January 2025",
    points: [
      "Shipped features end to end in React, TypeScript, Express and PostgreSQL. Designed the schemas in Prisma and built the REST APIs.",
    ],
  },
  {
    company: "Gigitise",
    what: "Marketplace for freelancers, remote",
    role: "Software Developer",
    dates: "January to April 2024",
    points: ["Cut page load time by 20% and connected the frontend to its REST APIs."],
  },
]

export const education = [
  {
    title: "B.Sc. Telecommunication and Information Engineering",
    where: "Dedan Kimathi University of Technology, Nyeri",
    dates: "2021 to 2026",
  },
  {
    title: "Network Defense and Endpoint Security",
    where: "Cisco Networking Academy",
    dates: "June 2026",
  },
]

/** Each skill, with the systems and jobs where it was used. */
export const skills: { group: string; items: { name: string; systems?: SystemSlug[]; also?: string }[] }[] = [
  {
    group: "Languages",
    items: [
      { name: "Go", systems: ["job-scheduler", "websocket-gateway", "ticketing"] },
      { name: "TypeScript", systems: ["mcp-server"], also: "Adamur" },
      { name: "SQL", systems: ["ticketing", "herd"], also: "AdZetu, Adamur" },
      { name: "Scala and Python", systems: ["analytics-pipeline"] },
    ],
  },
  {
    group: "Queues and coordination",
    items: [
      { name: "Kafka", systems: ["job-scheduler", "analytics-pipeline"] },
      { name: "etcd leader election", systems: ["job-scheduler"] },
      { name: "Idempotent writes", systems: ["job-scheduler", "mcp-server"] },
      { name: "Outbox pattern", systems: ["ticketing"] },
    ],
  },
  {
    group: "Data",
    items: [
      { name: "PostgreSQL", systems: ["ticketing", "herd"], also: "Adamur, AdZetu through Supabase" },
      { name: "MongoDB", systems: ["job-scheduler"] },
      { name: "Redis", systems: ["ticketing"] },
      { name: "Spark", systems: ["analytics-pipeline"] },
    ],
  },
  {
    group: "Identity and tenancy",
    items: [
      { name: "OAuth 2.1 with PKCE", systems: ["mcp-server"] },
      { name: "JWT", systems: ["ticketing"] },
      { name: "Role-based access", systems: ["herd"], also: "Patient Xpress" },
      { name: "Multi-tenant isolation", systems: ["ticketing", "herd"] },
    ],
  },
  {
    group: "Running it",
    items: [
      { name: "Docker", systems: ["job-scheduler", "herd"] },
      { name: "Kubernetes with KEDA", systems: ["job-scheduler"] },
      { name: "AWS (EC2, S3, RDS, IAM, VPC)", also: "A private-network deployment" },
      { name: "GitHub Actions", systems: ["herd"] },
    ],
  },
  {
    group: "Proving it works",
    items: [
      { name: "Prometheus and Grafana", systems: ["job-scheduler"] },
      { name: "Load testing", systems: ["job-scheduler", "websocket-gateway", "mcp-server"] },
      { name: "testcontainers", systems: ["job-scheduler"] },
      { name: "Jest and Cypress", systems: ["herd"] },
    ],
  },
  {
    group: "Interfaces",
    items: [
      { name: "React and Next.js", systems: ["herd"], also: "AdZetu, Adamur, Gigitise" },
      { name: "Motion and scroll", also: "Pictora, Penthouse, Homu" },
    ],
  },
]
