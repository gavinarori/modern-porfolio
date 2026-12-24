import type { DocsProject } from "./types.ts"

export const ticketing: DocsProject = {
  slug: "ticketing",
  name: "Ticketing Platform",
  tagline: "Multi-tenant event ticketing backend",
  description:
    "A multi-tenant ticketing backend in Go: waiting-room admission, Redis-backed seat holds, transactional order confirmation, and an outbox-pattern email dispatcher. Runs entirely on localhost — no hosted environment.",
  baseUrl: "http://localhost:8080",
  auth: {
    type: "Bearer JWT",
    header: "Authorization: Bearer <access_token>",
    description:
      "Fan and admin endpoints require a JWT from /auth/login (Authorization: Bearer <token>). Tenant scope is never taken from a header on authenticated calls — it's embedded in the token itself. Public, pre-auth endpoints (event browsing, joining the queue) instead require an X-Tenant-ID header. The one exception is admin bootstrap, which uses a shared X-Bootstrap-Secret instead of a JWT, since it exists to create the very first admin for a tenant.",
  },
  githubUrl: "https://github.com/gavinarori/ticketing-backend",
  architecture: {
    intro:
      "Clean layered design — domain (entities + interfaces, no infrastructure imports), service (business logic, transactions, idempotency), repository (Postgres + Redis implementations), handler (chi HTTP + middleware). Two binaries share the same config and domain code: cmd/api serves requests, cmd/worker runs the background tickers.",
    sections: [
      {
        heading: "Data stores",
        body: "Postgres is the source of truth for tenants, users, venues, events, inventory, orders, and the notification outbox. Redis holds everything short-lived and high-churn.",
        bullets: [
          "Postgres — row-level locks + CHECK constraints prevent overselling inventory at the database level, independent of application logic",
          "Redis — waiting-room queues and seat holds, both with TTLs; a worker sweep reconciles anything that drifts",
        ],
      },
      {
        heading: "Multi-tenancy",
        body: "Every query is scoped by tenant_id, but the source of that scope differs by endpoint type.",
        bullets: [
          "Authenticated endpoints (fan or admin) — tenant comes from the JWT, never a client-supplied header, so a valid token for tenant A can't be pointed at tenant B's data",
          "Public endpoints (browsing events, joining the queue before login) — tenant comes from X-Tenant-ID, since there's no token yet to carry it",
        ],
      },
      {
        heading: "Waiting room & admission",
        body: "Joining the queue is an HTTP call, but admission out of it deliberately is not.",
        bullets: [
          "POST /events/{id}/queue enqueues a fan; GET on the same path reports position and whether they're admitted",
          "Admission only happens via the worker's ticker (or AdmitNext internally) — there is no HTTP route that jumps the queue",
          "HoldSeat requires admitted: true first, so cmd/worker has to be running for the purchase path to complete end to end",
        ],
      },
      {
        heading: "Payments",
        body: "Stripe integration runs in mock mode whenever STRIPE_SECRET_KEY is left empty, which is the expected local setup.",
        bullets: [
          "Mock mode returns deterministic responses instead of calling out to Stripe, so the full authorize → webhook → paid flow is testable with no real keys",
          "Webhook signatures still have to be computed by the caller: hex(HMAC-SHA256(raw_body, STRIPE_WEBHOOK_SECRET)) — no timestamp prefix, unlike Stripe's real t=...,v1=... format",
        ],
      },
      {
        heading: "Notifications (outbox pattern)",
        body: "Order confirmation emails are queued, not sent inline, so a slow or failing email provider can never affect payment confirmation.",
        bullets: [
          "ConfirmPayment enqueues a notification row in the same Postgres transaction that marks the order paid — both commit or neither does",
          "cmd/worker's dispatch loop picks up pending notifications and sends them through a swappable EmailSender (SMTP in real config, a console logger when SMTP_* is unset)",
        ],
      },
    ],
    tradeoffs: [
      "Redis holds give low-latency contention handling at the cost of eventual consistency with Postgres — accepted because a hold that times out is a far better failure mode than overselling a seat",
      "Waiting-room admission is intentionally worker-only with no direct HTTP path, trading a bit of testing convenience for a queue that can't be bypassed",
      "Mock payment mode trades payment realism for full local testability — the webhook signature still has to be computed correctly, so the integration is exercised, just not against real Stripe",
      "Notifications are fully decoupled via an outbox table rather than sent synchronously — a stalled email provider can never block or roll back a paid order",
    ],
  },
  localSetup: {
    intro:
      "Everything below runs against localhost only. Two terminals are needed: cmd/api serves the endpoints below; cmd/worker handles waiting-room admission and email dispatch, and the purchase path won't complete without it.",
    steps: [
      {
        title: "Start Postgres and Redis",
        description:
          "Bring up local infra with Docker, or point the API at your own Postgres/Redis instances via the env vars in the next step.",
        command: "docker-compose up -d",
      },
      {
        title: "Configure environment",
        description:
          "Copy the example env file and fill in DATABASE_URL, REDIS_ADDR, JWT_SECRET, JWT_REFRESH_SECRET, and ADMIN_BOOTSTRAP_SECRET. Leave STRIPE_SECRET_KEY empty to run payments in mock mode — that's the intended local setup. SMTP_* is optional; without it, the worker logs emails to the console instead of sending them.",
        command: "cp .env.example .env",
      },
      {
        title: "Run migrations",
        description: "Pulls dependencies and applies every migration up to the current schema.",
        command: "go mod tidy && make migrate-up",
      },
      {
        title: "Start the API server",
        description: "This is the only binary that serves HTTP traffic — every endpoint below talks to it.",
        command: "go run ./cmd/api",
      },
      {
        title: "Start the worker (second terminal)",
        description:
          "Runs the waiting-room admission ticker and the notification dispatch loop. Without this running, joining the queue will never flip to admitted: true and paid orders will never send a confirmation email.",
        command: "go run ./cmd/worker",
      },
      {
        title: "Seed a tenant",
        description:
          "There's no endpoint for this yet — it's a direct insert. Keep the returned id; it's the X-Tenant-ID for every public request and the tenant_id for bootstrap.",
        command:
          "INSERT INTO tenants (id, slug, name) VALUES (gen_random_uuid(), 'my-club', 'My Club') RETURNING id;",
      },
      {
        title: "Bootstrap the first admin",
        description:
          "Uses the shared X-Bootstrap-Secret rather than a JWT, since no admin exists yet to issue one. See Admin Bootstrap below for the full request.",
      },
      {
        title: "Verify",
        description: "Confirms the API is up and that it can reach Postgres and Redis.",
        command: "curl localhost:8080/healthz && curl localhost:8080/readyz",
      },
    ],
  },
  groups: [
    {
      name: "Health & Status",
      description: "No auth required. Used for liveness/readiness checks, not by fans or admins.",
      endpoints: [
        {
          id: "healthz",
          method: "GET",
          path: "/healthz",
          summary: "Liveness probe",
          description: "Returns 200 if the process is alive. Does not check Postgres or Redis.",
          responseExample: `{
  "status": "ok"
}`,
          codeSamples: [
            { label: "cURL", language: "bash", code: `curl http://localhost:8080/healthz` },
          ],
        },
        {
          id: "readyz",
          method: "GET",
          path: "/readyz",
          summary: "Readiness probe",
          description: "Pings Postgres and Redis. Returns 503 if either is unreachable.",
          responseExample: `{
  "status": "ready",
  "checks": {
    "postgres": "ok",
    "redis": "ok"
  }
}`,
          codeSamples: [
            { label: "cURL", language: "bash", code: `curl http://localhost:8080/readyz` },
          ],
        },
      ],
    },
    {
      name: "Auth",
      description: "Registration and login are public. Refresh rotates the token pair; the old refresh token is invalidated on use.",
      endpoints: [
        {
          id: "auth-register",
          method: "POST",
          path: "/api/v1/auth/register",
          summary: "Register a fan",
          description: "Always creates a fan-role account — there's no role field to set here. Admins are created only via bootstrap.",
          params: [
            { name: "email", type: "string", in: "body", required: true, description: "Must be unique" },
            { name: "password", type: "string", in: "body", required: true, description: "Plaintext over the wire, hashed server-side" },
            { name: "first_name", type: "string", in: "body", required: true, description: "" },
            { name: "last_name", type: "string", in: "body", required: true, description: "" },
          ],
          responseExample: `{
  "data": {
    "id": "usr_2f1a9c",
    "email": "fan@example.com",
    "role": "fan"
  }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "fan@example.com",
    "password": "hunter2-but-better",
    "first_name": "Alex",
    "last_name": "Morgan"
  }'`,
            },
          ],
        },
        {
          id: "auth-login",
          method: "POST",
          path: "/api/v1/auth/login",
          summary: "Log in",
          description: "Works for both fan and admin accounts. Returns an access/refresh pair.",
          params: [
            { name: "email", type: "string", in: "body", required: true, description: "" },
            { name: "password", type: "string", in: "body", required: true, description: "" },
          ],
          responseExample: `{
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
    "expires_at": "2026-09-17T15:30:00Z"
  }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{ "email": "fan@example.com", "password": "hunter2-but-better" }'`,
            },
            {
              label: "JavaScript",
              language: "javascript",
              code: `const { data } = await fetch("http://localhost:8080/api/v1/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
}).then((r) => r.json())

const { access_token, refresh_token } = data`,
            },
          ],
        },
        {
          id: "auth-refresh",
          method: "POST",
          path: "/api/v1/auth/refresh",
          summary: "Refresh the token pair",
          description: "Exchanges a valid refresh token for a new access/refresh pair. The old refresh token is invalidated immediately.",
          params: [
            { name: "refresh_token", type: "string", in: "body", required: true, description: "" },
          ],
          responseExample: `{
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
    "expires_at": "2026-09-17T16:30:00Z"
  }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/auth/refresh \\
  -H "Content-Type: application/json" \\
  -d '{ "refresh_token": "'"$REFRESH_TOKEN"'" }'`,
            },
          ],
        },
        {
          id: "auth-logout",
          method: "POST",
          path: "/api/v1/auth/logout",
          summary: "Log out",
          description: "Invalidates the given refresh token server-side.",
          params: [
            { name: "refresh_token", type: "string", in: "body", required: true, description: "" },
          ],
          responseExample: `{
  "data": { "success": true }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/auth/logout \\
  -H "Content-Type: application/json" \\
  -d '{ "refresh_token": "'"$REFRESH_TOKEN"'" }'`,
            },
          ],
        },
        {
          id: "auth-me",
          method: "GET",
          path: "/api/v1/me",
          summary: "Current user",
          description: "Returns the identity embedded in the access token.",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "Bearer <access_token>" },
          ],
          responseExample: `{
  "data": {
    "id": "usr_2f1a9c",
    "email": "fan@example.com",
    "role": "fan",
    "tenant_id": "ten_9e2b4f"
  }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl http://localhost:8080/api/v1/me \\
  -H "Authorization: Bearer $TOKEN"`,
            },
          ],
        },
      ],
    },
    {
      name: "Admin Bootstrap",
      description: "Shared-secret, not JWT. This is the only way to create the first admin for a tenant — every other admin action requires an admin JWT.",
      endpoints: [
        {
          id: "admin-bootstrap",
          method: "POST",
          path: "/api/v1/admin/bootstrap",
          summary: "Create the first admin for a tenant",
          description: "Requires the ADMIN_BOOTSTRAP_SECRET configured in .env, not a token. Run this once per tenant, right after seeding it.",
          params: [
            { name: "X-Bootstrap-Secret", type: "string", in: "header", required: true, description: "Must match ADMIN_BOOTSTRAP_SECRET" },
            { name: "tenant_id", type: "string", in: "body", required: true, description: "From the tenant you seeded via SQL" },
            { name: "email", type: "string", in: "body", required: true, description: "" },
            { name: "password", type: "string", in: "body", required: true, description: "" },
            { name: "first_name", type: "string", in: "body", required: true, description: "" },
            { name: "last_name", type: "string", in: "body", required: true, description: "" },
          ],
          responseExample: `{
  "data": {
    "id": "usr_admin_1a2b",
    "email": "admin@my-club.local",
    "role": "admin",
    "tenant_id": "ten_9e2b4f"
  }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/admin/bootstrap \\
  -H "X-Bootstrap-Secret: $ADMIN_BOOTSTRAP_SECRET" \\
  -H "Content-Type: application/json" \\
  -d '{
    "tenant_id": "ten_9e2b4f",
    "email": "admin@my-club.local",
    "password": "change-me-locally",
    "first_name": "Site",
    "last_name": "Admin"
  }'`,
            },
          ],
        },
      ],
    },
    {
      name: "Admin: Venues & Events",
      description: "All require an admin JWT (from logging in as the bootstrapped admin). Tenant scope comes from the token — there's no tenant field or header to set here.",
      endpoints: [
        {
          id: "admin-create-venue",
          method: "POST",
          path: "/api/v1/admin/venues",
          summary: "Create a venue",
          description: "",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "Bearer <admin_access_token>" },
            { name: "name", type: "string", in: "body", required: true, description: "" },
            { name: "address", type: "string", in: "body", required: true, description: "" },
            { name: "city", type: "string", in: "body", required: true, description: "" },
            { name: "country", type: "string", in: "body", required: true, description: "" },
            { name: "timezone", type: "string", in: "body", required: true, description: "IANA timezone, e.g. Europe/London" },
            { name: "capacity", type: "integer", in: "body", required: true, description: "" },
          ],
          responseExample: `{
  "data": {
    "id": "ven_1a2b3c",
    "name": "My Club Stadium",
    "capacity": 45000
  }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/admin/venues \\
  -H "Authorization: Bearer $ADMIN_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "My Club Stadium",
    "address": "1 Stadium Way",
    "city": "Manchester",
    "country": "UK",
    "timezone": "Europe/London",
    "capacity": 45000
  }'`,
            },
          ],
        },
        {
          id: "admin-list-venues",
          method: "GET",
          path: "/api/v1/admin/venues",
          summary: "List venues",
          description: "",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "Bearer <admin_access_token>" },
          ],
          responseExample: `{
  "data": [
    { "id": "ven_1a2b3c", "name": "My Club Stadium", "capacity": 45000 }
  ]
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl http://localhost:8080/api/v1/admin/venues \\
  -H "Authorization: Bearer $ADMIN_TOKEN"`,
            },
          ],
        },
        {
          id: "admin-create-seat-category",
          method: "POST",
          path: "/api/v1/admin/seat-categories",
          summary: "Create a seat category",
          description: "A reusable label (e.g. \"North Stand\") that ticket categories attach to per event.",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "Bearer <admin_access_token>" },
            { name: "name", type: "string", in: "body", required: true, description: "" },
            { name: "color", type: "string", in: "body", required: true, description: "Hex color used in seat-map UIs" },
          ],
          responseExample: `{
  "data": { "id": "cat_north_stand", "name": "North Stand", "color": "#3b82f6" }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/admin/seat-categories \\
  -H "Authorization: Bearer $ADMIN_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{ "name": "North Stand", "color": "#3b82f6" }'`,
            },
          ],
        },
        {
          id: "admin-create-event",
          method: "POST",
          path: "/api/v1/admin/events",
          summary: "Create an event",
          description: "Creates the event shell. No inventory exists until a ticket category is published against it.",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "Bearer <admin_access_token>" },
            { name: "venue_id", type: "string", in: "body", required: true, description: "" },
            { name: "name", type: "string", in: "body", required: true, description: "" },
            { name: "home_team", type: "string", in: "body", required: true, description: "" },
            { name: "away_team", type: "string", in: "body", required: true, description: "" },
            { name: "starts_at", type: "string (RFC3339)", in: "body", required: true, description: "" },
            { name: "sales_start_at", type: "string (RFC3339)", in: "body", required: true, description: "" },
            { name: "sales_end_at", type: "string (RFC3339)", in: "body", required: true, description: "" },
          ],
          responseExample: `{
  "data": {
    "id": "evt_7f3a9c",
    "name": "My Club vs Visitors FC",
    "status": "draft"
  }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/admin/events \\
  -H "Authorization: Bearer $ADMIN_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "venue_id": "ven_1a2b3c",
    "name": "My Club vs Visitors FC",
    "home_team": "My Club",
    "away_team": "Visitors FC",
    "starts_at": "2026-11-01T15:00:00Z",
    "sales_start_at": "2026-10-01T09:00:00Z",
    "sales_end_at": "2026-11-01T13:00:00Z"
  }'`,
            },
          ],
        },
        {
          id: "admin-create-ticket-category",
          method: "POST",
          path: "/api/v1/admin/events/{eventID}/ticket-categories",
          summary: "Attach a ticket category to an event",
          description: "Links a seat category to this event with a price. Still no purchasable inventory until published.",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "Bearer <admin_access_token>" },
            { name: "eventID", type: "string", in: "path", required: true, description: "" },
            { name: "seat_category_id", type: "string", in: "body", required: true, description: "" },
            { name: "price_cents", type: "integer", in: "body", required: true, description: "" },
            { name: "currency", type: "string", in: "body", required: true, description: "ISO 4217, e.g. GBP" },
            { name: "max_per_order", type: "integer", in: "body", required: true, description: "" },
          ],
          responseExample: `{
  "data": {
    "id": "etc_4c8e2d",
    "seat_category_id": "cat_north_stand",
    "price_cents": 4500,
    "currency": "GBP"
  }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/admin/events/evt_7f3a9c/ticket-categories \\
  -H "Authorization: Bearer $ADMIN_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "seat_category_id": "cat_north_stand",
    "price_cents": 4500,
    "currency": "GBP",
    "max_per_order": 6
  }'`,
            },
          ],
        },
        {
          id: "admin-publish-event",
          method: "POST",
          path: "/api/v1/admin/events/{eventID}/publish",
          summary: "Publish inventory and flip the event on sale",
          description: "Generates the actual purchasable inventory rows for a ticket category and moves the event to on_sale.",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "Bearer <admin_access_token>" },
            { name: "eventID", type: "string", in: "path", required: true, description: "" },
            { name: "event_ticket_category_id", type: "string", in: "body", required: true, description: "" },
            { name: "quantity", type: "integer", in: "body", required: true, description: "How many GA units to generate" },
          ],
          responseExample: `{
  "data": {
    "event_id": "evt_7f3a9c",
    "status": "on_sale",
    "generated": 500
  }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/admin/events/evt_7f3a9c/publish \\
  -H "Authorization: Bearer $ADMIN_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{ "event_ticket_category_id": "etc_4c8e2d", "quantity": 500 }'`,
            },
          ],
        },
      ],
    },
    {
      name: "Fan: Browsing",
      description: "Public — no JWT required, but every request needs X-Tenant-ID since there's no token yet to carry tenant scope.",
      endpoints: [
        {
          id: "list-events",
          method: "GET",
          path: "/api/v1/events",
          summary: "List events",
          description: "Returns events for the given tenant.",
          params: [
            { name: "X-Tenant-ID", type: "string", in: "header", required: true, description: "" },
          ],
          responseExample: `{
  "data": [
    {
      "id": "evt_7f3a9c",
      "name": "My Club vs Visitors FC",
      "status": "on_sale",
      "starts_at": "2026-11-01T15:00:00Z"
    }
  ]
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl http://localhost:8080/api/v1/events \\
  -H "X-Tenant-ID: $TENANT_ID"`,
            },
          ],
        },
        {
          id: "get-event",
          method: "GET",
          path: "/api/v1/events/{id}",
          summary: "Get event details",
          description: "Includes ticket categories and live available counts.",
          params: [
            { name: "X-Tenant-ID", type: "string", in: "header", required: true, description: "" },
            { name: "id", type: "string", in: "path", required: true, description: "" },
          ],
          responseExample: `{
  "data": {
    "id": "evt_7f3a9c",
    "name": "My Club vs Visitors FC",
    "status": "on_sale",
    "ticket_categories": [
      { "id": "etc_4c8e2d", "name": "North Stand", "price_cents": 4500, "available": 487 }
    ]
  }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl http://localhost:8080/api/v1/events/evt_7f3a9c \\
  -H "X-Tenant-ID: $TENANT_ID"`,
            },
          ],
        },
      ],
    },
    {
      name: "Fan: Waiting Room",
      description: "Bearer token + X-Tenant-ID both required. Admission happens automatically via cmd/worker within a few seconds — there is no HTTP route to admit yourself.",
      endpoints: [
        {
          id: "join-queue",
          method: "POST",
          path: "/api/v1/events/{eventID}/queue",
          summary: "Join the waiting room",
          description: "",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "" },
            { name: "X-Tenant-ID", type: "string", in: "header", required: true, description: "" },
            { name: "eventID", type: "string", in: "path", required: true, description: "" },
          ],
          responseExample: `{
  "data": { "admitted": false, "position": 42 }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/events/evt_7f3a9c/queue \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "X-Tenant-ID: $TENANT_ID"`,
            },
          ],
        },
        {
          id: "get-queue",
          method: "GET",
          path: "/api/v1/events/{eventID}/queue",
          summary: "Check queue status",
          description: "Poll until admitted is true — make sure cmd/worker is running in a second terminal, or this never flips.",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "" },
            { name: "X-Tenant-ID", type: "string", in: "header", required: true, description: "" },
            { name: "eventID", type: "string", in: "path", required: true, description: "" },
          ],
          responseExample: `{
  "data": { "admitted": true, "position": 0 }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl http://localhost:8080/api/v1/events/evt_7f3a9c/queue \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "X-Tenant-ID: $TENANT_ID"`,
            },
          ],
        },
      ],
    },
    {
      name: "Fan: Inventory & Holds",
      description: "Bearer token + X-Tenant-ID both required. Requires admitted: true from the queue above.",
      endpoints: [
        {
          id: "hold-inventory",
          method: "POST",
          path: "/api/v1/inventory/{id}/hold",
          summary: "Hold an inventory unit",
          description: "Reserves it for a short TTL. Grab the id from GET /events/{id} in local testing.",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "" },
            { name: "X-Tenant-ID", type: "string", in: "header", required: true, description: "" },
            { name: "id", type: "string", in: "path", required: true, description: "Inventory unit id" },
            { name: "event_id", type: "string", in: "body", required: true, description: "" },
          ],
          responseExample: `{
  "data": { "hold_token": "hld_9e2b4f", "expires_at": "2026-09-17T15:38:00Z" }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/inventory/inv_1a2b/hold \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "X-Tenant-ID: $TENANT_ID" \\
  -H "Content-Type: application/json" \\
  -d '{ "event_id": "evt_7f3a9c" }'`,
            },
          ],
        },
        {
          id: "release-inventory",
          method: "POST",
          path: "/api/v1/inventory/{id}/release",
          summary: "Release a hold early",
          description: "Returns the unit to available inventory before its TTL expires naturally.",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "" },
            { name: "X-Tenant-ID", type: "string", in: "header", required: true, description: "" },
            { name: "id", type: "string", in: "path", required: true, description: "" },
            { name: "hold_token", type: "string", in: "body", required: true, description: "" },
          ],
          responseExample: `{
  "data": { "released": true }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/inventory/inv_1a2b/release \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "X-Tenant-ID: $TENANT_ID" \\
  -H "Content-Type: application/json" \\
  -d '{ "hold_token": "hld_9e2b4f" }'`,
            },
          ],
        },
      ],
    },
    {
      name: "Fan: Orders",
      description: "Bearer token + X-Tenant-ID both required. Confirming payment happens via the Stripe webhook below, not a client-facing endpoint.",
      endpoints: [
        {
          id: "create-order",
          method: "POST",
          path: "/api/v1/orders",
          summary: "Create an order from active holds",
          description: "idempotency_key makes retries safe. Each item references an inventory_id + the hold_token that reserved it.",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "" },
            { name: "X-Tenant-ID", type: "string", in: "header", required: true, description: "" },
            { name: "idempotency_key", type: "string", in: "body", required: true, description: "" },
            { name: "items", type: "array", in: "body", required: true, description: "[{ inventory_id, hold_token }]" },
          ],
          responseExample: `{
  "data": {
    "id": "ord_4c8e2d",
    "status": "pending_payment",
    "total_cents": 4500
  }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/orders \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "X-Tenant-ID: $TENANT_ID" \\
  -H "Content-Type: application/json" \\
  -d '{
    "idempotency_key": "'"$(uuidgen)"'",
    "items": [{ "inventory_id": "inv_1a2b", "hold_token": "hld_9e2b4f" }]
  }'`,
            },
          ],
        },
        {
          id: "authorize-order",
          method: "POST",
          path: "/api/v1/orders/{id}/authorize",
          summary: "Authorize payment",
          description: "In mock mode (STRIPE_SECRET_KEY unset) this returns a deterministic client_secret rather than calling Stripe.",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "" },
            { name: "X-Tenant-ID", type: "string", in: "header", required: true, description: "" },
            { name: "id", type: "string", in: "path", required: true, description: "" },
          ],
          responseExample: `{
  "data": { "client_secret": "pi_mock_3Nq_secret_abc123" }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl -X POST http://localhost:8080/api/v1/orders/ord_4c8e2d/authorize \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "X-Tenant-ID: $TENANT_ID"`,
            },
          ],
        },
        {
          id: "list-orders",
          method: "GET",
          path: "/api/v1/orders",
          summary: "List your own orders",
          description: "",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "" },
            { name: "X-Tenant-ID", type: "string", in: "header", required: true, description: "" },
          ],
          responseExample: `{
  "data": [
    { "id": "ord_4c8e2d", "status": "paid", "total_cents": 4500 }
  ]
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl http://localhost:8080/api/v1/orders \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "X-Tenant-ID: $TENANT_ID"`,
            },
          ],
        },
        {
          id: "get-order",
          method: "GET",
          path: "/api/v1/orders/{id}",
          summary: "Get a single order",
          description: "Check status: paid here after firing the webhook below.",
          params: [
            { name: "Authorization", type: "string", in: "header", required: true, description: "" },
            { name: "X-Tenant-ID", type: "string", in: "header", required: true, description: "" },
            { name: "id", type: "string", in: "path", required: true, description: "" },
          ],
          responseExample: `{
  "data": { "id": "ord_4c8e2d", "status": "paid", "total_cents": 4500 }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `curl http://localhost:8080/api/v1/orders/ord_4c8e2d \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "X-Tenant-ID: $TENANT_ID"`,
            },
          ],
        },
      ],
    },
    {
      name: "Webhooks",
      description: "No Bearer token — authenticated instead by a computed Stripe-Signature header. This is the call that actually flips an order to paid and enqueues its confirmation notification.",
      endpoints: [
        {
          id: "stripe-webhook",
          method: "POST",
          path: "/webhooks/stripe",
          summary: "Stripe payment webhook",
          description: "In mock mode the signature is hex(HMAC-SHA256(raw_body, STRIPE_WEBHOOK_SECRET)) — no timestamp prefix, unlike real Stripe's t=...,v1=... format. Compute it outside Postman with openssl, or with a pre-request script.",
          params: [
            { name: "Stripe-Signature", type: "string", in: "header", required: true, description: "hex(HMAC-SHA256(raw_body, STRIPE_WEBHOOK_SECRET))" },
          ],
          responseExample: `{
  "data": { "received": true }
}`,
          codeSamples: [
            {
              label: "cURL",
              language: "bash",
              code: `BODY='{"type":"payment_intent.succeeded","data":{"object":{"id":"pi_mock_3Nq"}}}'
SIG=$(openssl dgst -sha256 -hmac "$STRIPE_WEBHOOK_SECRET" <<< "$BODY" | sed 's/^.* //')

curl -X POST http://localhost:8080/webhooks/stripe \\
  -H "Stripe-Signature: $SIG" \\
  -H "Content-Type: application/json" \\
  -d "$BODY"`,
            },
          ],
        },
      ],
    },
  ],
}
