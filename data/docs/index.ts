import { jobScheduler } from "./job-scheduler.ts"
import { ticketing } from "./ticketing.ts"

export type { DocsProject, Endpoint, EndpointGroup } from "./types.ts"
export const docs = [jobScheduler, ticketing]
