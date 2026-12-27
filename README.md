# Relay

**Turn nearby screens into one shared workspace.** Open Relay on a laptop, scan a QR code with a phone, and place the phone to the right in the layout editor. Drag a photograph toward the laptop’s right edge. Part of it appears on the phone before you let go. Release, pick it up on the phone, then draw on it or request the original file.

> **Build status — specification ready, implementation pending.** This README is the product brief, engineering plan and release checklist for v1.0. Features below are acceptance criteria. Replace this notice with verified links, supported devices and measured results only after the public release passes the checks.

| Decision | Commitment |
| --- | --- |
| Goal | A live, install-free portfolio project somebody else can actually use |
| Deadline | Ten consecutive build days, including deployment, physical device tests and documentation |
| Operating cost | **$0 in new spending** on free plans, subject to quotas. No card-dependent service, paid API, domain purchase or runtime AI |
| Primary test pair | Windows laptop with Chrome or Edge and Android phone with Chrome, on the public HTTPS origin |
| Room size | Two to four browser clients, including the host. Support one client while waiting for others |
| Solo experience | A working local playground for visitors with only one screen |
| Public release | Pending. Record the exact deployed URL, playground URL, commit and test date in the [release record](#release-record) |

[Start here](#start-here) · [Features](#what-to-build) · [Architecture](#architecture) · [Cost](#zero-dollar-operating-plan) · [Setup](#setup-and-first-deployment) · [Protocol](#room-protocol) · [Geometry](#screen-geometry-and-handoffs) · [Files](#file-transfer) · [Limitations](#browser-and-network-limitations) · [10 days](#ten-day-plan) · [Release](#release-checklist)

## Start here

If you are the next implementation agent, read this section and the [ten-day plan](#ten-day-plan) before writing code.

1. Inspect the working tree, any local instructions and the latest test results. This handoff starts with a documentation-only project. Preserve existing work if implementation has since begun.
2. Use the stack and constraints below. Begin with the [bootstrap commands](#setup-and-first-deployment) only when the app does not exist. Keep this file at the project root.
3. **First end-to-end milestone by Day 3** — serve a page and a Worker from one origin. Have two isolated browser contexts join the same room and move a single coloured rectangle. Verify on the public test URL with a real phone before building the rest of the UI.
4. Implement one complete interaction at a time, including authorization, validation, reconnection behaviour, visible failures and tests. Reuse the same room logic in live sessions and the playground.
5. Create `docs/progress.md` on Day 1. At each handoff record the commit, last passing checks, actual device results, open defects and next concrete action. Check off a release item only with evidence.
6. When hosting access is missing, complete local work, tests and a deployment dry run. Record the exact account action still required. Never claim an untested deployment or silently provision a paid service.

### Why this project exists

Moving a photo from a phone to a laptop often means opening a messaging app, uploading the file and finding it again on the other device. Relay lets someone use the position of their screens to choose the destination. The same workspace lets a student photograph handwritten notes, annotate them from a phone and save a board on the laptop.

The engineering story is how Relay maps one scene onto different screens, resolves simultaneous edits, transfers bytes safely, survives a sleeping phone and stays useful with limited infrastructure. A recruiter should be able to experience the main interaction within 15 seconds of opening the site.

### Handoff prompt

> Build Relay v1 from this README. Inspect the repository and any recorded progress, then implement the first unfinished milestone. Use real browser sessions for live mode. Reserve simulation for the labelled playground and automated tests. Keep the deployment on free services. Run the relevant tests, fix regressions and update the progress log with evidence. Continue through the remaining milestones in order. Report any account or physical-device dependency precisely. Never invent a URL, test result or benchmark.

## What to build

### The first minute

1. **Create workspace** opens a private temporary room. Show a QR code, a readable room code, the time remaining and the host’s named screen.
2. **Join workspace** accepts the phone’s normal QR scanner or a typed code. The guest chooses a name. Both screens show the same short pairing label. The host approves the matching request.
3. **Arrange screens** shows live aspect ratios. Drag a phone beside the laptop, or use labelled move buttons. Identify a device by pulsing its border and displaying its name. Save the order once for everybody.
4. **Place a photo** offers a bundled sample, an image picker, drag-in on desktop and a phone camera option. Explain who can see the preview before sharing it.
5. **Move it** shows the same object crossing the seam. The receiving screen highlights the destination. Release to settle the object, or use **Send to device** without dragging.
6. **Keep it** lets the receiver request the original, see the transfer route and progress, verify completion and explicitly download it. Moving the canvas object never deletes the source file.

### Release features

All rows in this table belong to the ten-day target. Each has a deliberately bounded implementation and an observable result.

| Capability | Implementation and completion test |
| --- | --- |
| Pairing and access | Generate QR locally. Approve or decline a guest, rename devices, identify a screen, lock new joins, remove a member and end a room. A removed member cannot reconnect with its old token. |
| Screen layout | Support a horizontal row or vertical column of up to four screens. Reorder by drag or buttons. Rotate a phone and recompute dimensions without losing items. |
| Shared objects | Place, select, move, scale, bring forward and delete images, plain-text notes and file cards. Provide a list of objects and **Bring here** for content out of reach. |
| Cross-screen handoff | Clip one scene into adjacent viewports. Show a ghost preview, a destination indicator and a brief landing animation. Support a directional flick and a keyboard-accessible send action. A failed handoff returns to the last committed position. |
| Whiteboard and drawing pad | Support live ink, three brush sizes, colour selection, stroke erasure, undo of your own last stroke and PNG export. In pad mode the whole phone maps to the chosen laptop viewport. |
| Shared shelf | Share plain text, code and links deliberately. Keep the latest ten entries during the room, with copy, remove and send actions. Preserve whitespace. Never monitor the operating system clipboard. |
| Direct file transfers | Offer one original to one approved peer. Show name, size, route, progress, cancel, retry and verified download. Use the [fallback policy](#file-transfer) when direct connectivity fails. |
| Phone capture | Use the rear camera picker or photo library. Preview and confirm before placing a reduced image on the canvas. Keep the original available on the source device for a separately approved transfer. |
| Panorama and pointing | Fit one shared image across the full screen strip. Allow the host to pan and zoom. A phone can act as a temporary laser pointer on a chosen viewport. Exit restores the original board. |
| Presence and recovery | Show named cursors, connected, reconnecting and unavailable states. Rejoin with a fresh snapshot after reload or a network change. Never show a completed transfer based on elapsed time. |
| Connection inspector | Display measured room round-trip time, peer connection state, actual transfer route, acknowledged bytes and throughput. Show “Unavailable” before a measurement exists. |
| Solo playground | Render independent laptop and phone viewports on one page. Include a local sample image, swap order, drag, flick, send, draw, panorama and reset. No backend, login, permission request or second device needed. |

### Interaction and visual design

- **Home** at `/` has a concise product explanation, **Create workspace**, **Join** and **Try demo**. Let the sample interaction teach the product. Keep the demo within one click on mobile.
- **Join** at `/join` accepts pasted codes with spaces and hyphens. Explain pending approval, expired rooms and denied requests. Keep retries visible.
- **Workspace** at `/room` gives the canvas most of the screen. Use a compact room bar, floating tool strip and a collapsible device and transfer drawer. On mobile, use a thumb-accessible bottom tool strip and safe-area padding.
- **Playground** at `/demo` is clearly labelled as a simulation. Use two views of the same local state and the same geometry, gesture recognizer and drawing components as the live app. Never display simulated latency as real telemetry.
- **Appearance** uses restrained graphite and light surfaces, one accent for active edges, high-contrast ink and device labels paired with colour. Respect system theme and reduced motion. Keep core tools visible without hover.
- **Accessibility** includes focus restoration, keyboard navigation, labelled buttons, touch targets around 44 CSS pixels, a DOM object list alongside the canvas and polite announcements for joins, handoffs and transfer outcomes. Use Escape to cancel and Delete only when the board has focus. Keep browser zoom available outside the drawing surface.
- **Privacy** at `/privacy` explains access, expiry, what passes through the server, exposure to approved peers, local downloads and how to end a session. Link it from pairing and file offers.

### Scope boundary

Ship a complete browser workspace for the release features above. Keep arbitrary two-dimensional screen grids, automatic physical positioning, native desktop control, persistent accounts, cloud drives, background clipboard sync and remote desktop streaming outside v1.

Synchronized video is a follow-up. A future version can let each device load the same local clip, verify matching content, start on a shared clock after a user gesture and correct measured drift. Keep unfinished controls out of the release. Reserve Days 9 and 10 for testing and launch.

## Architecture

Use a single Cloudflare Workers Free deployment. Vite builds the React UI into static files. The Worker handles only the room API and WebSocket upgrades. One SQLite-backed Durable Object per room orders changes, stores bounded session state and forwards signaling. The browsers transfer original files directly when possible.

```mermaid
flowchart TD
    A["Laptop browser"] <-->|"WSS"| W["Worker API"]
    B["Phone browser"] <-->|"WSS"| W
    W <-->|"Room binding"| R["RelayRoom"]
    R <-->|"Temporary state"| S["Room SQLite"]
    A <-->|"WebRTC data channel"| B
    D["Static playground"] --> L["Local room adapter"]
    L --> E["Shared scene logic"]
    A --> E
    B --> E
```

### Technology choices

| Layer | Choice | Why it is here |
| --- | --- | --- |
| UI | React, strict TypeScript, Vite, CSS Modules, Lucide | Typed controls, small static build and accessible HTML around the board |
| Canvas | Canvas 2D, Pointer Events, requestAnimationFrame | One drawing path for touch, pen and mouse. Explicit clipping and transforms make seams testable |
| Client state | Zustand plus a pure TypeScript reducer | One store per workspace. Keep animation samples in refs so a pointer move does not rerender every toolbar |
| Shared contracts | Zod schemas and inferred TypeScript types | Validate both incoming and outgoing data. Share limits, IDs, errors and transforms between runtimes |
| Pairing | qrcode.react and browser Web Crypto | Render QR locally and create unpredictable identifiers without sending invites to another service |
| Live rooms | Native WebSocket, Worker and hibernating Durable Object | One coordinator per room, ordered changes and recovery without an always-running Node server |
| Storage | SQLite-backed Durable Object storage | Session state, deduplication, expiry and compressed previews only. No separate database subscription |
| File transport | RTCPeerConnection, RTCDataChannel, public STUN and a capped WSS fallback | Direct transfers when possible, with a clear fallback for small files |
| Verification | Vitest, Playwright, local Wrangler runtime and physical devices | Test geometry, server rules, independent clients and hardware-specific behaviour |
| Delivery | npm lockfile, Wrangler CLI and a free workers.dev address | Same-origin HTTPS, WebSockets and a repeatable deployment from a local machine |

Node runs the build and development tools. The deployed backend uses Workers APIs. Skip Express, Socket.IO, a separate frontend host, Redis and third-party analytics. The client never needs an OpenAI API key, and the deployed app has no dependency on the developer’s ChatGPT subscription.

## Zero-dollar operating plan

**Use a Workers Free account and a free workers.dev address.** Confirm the account plan before the first deployment and again at release. No paid plan, trial credits, purchased domain, payment method requirement, metered TURN, object storage, external QR service or AI API belongs in this design. Use local builds and tests. The budget covers incremental project expenses and assumes access to devices and the internet.

The following figures are a planning snapshot from Cloudflare’s documentation, reviewed on 26 December 2026. They are shared account allowances, not a guaranteed number of users. Recheck the linked provider pages before launch.

| Resource | Published free allowance | Engineering decision |
| --- | --- | --- |
| [Static assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) | Static asset requests are free and unlimited | Serve the home page, sample art, privacy page and playground as static assets. Only `/api/*` runs Worker code first. |
| [Workers](https://developers.cloudflare.com/workers/platform/pricing/) | 100,000 dynamic requests per day, 10 ms CPU per free invocation | Validate and route upgrades. Keep images, hashing and canvas work in the browser. No polling loop. |
| [Durable Object compute](https://developers.cloudflare.com/durable-objects/platform/pricing/) | 100,000 request units and 13,000 GB-s per day | One shared object per room. Use WebSocket hibernation. Incoming WebSocket messages count at 20 per billing request, plus upgrades, alarms and other calls. |
| [Room storage](https://developers.cloudflare.com/durable-objects/platform/limits/) | 5 GB per account, 1 GB per free object, [5 million rows read and 100,000 rows written daily](https://developers.cloudflare.com/durable-objects/platform/pricing/) across the account | Use SQLite-backed rooms. Save final changes and compressed previews. Expire rooms and bound write frequency. |
| [STUN](https://developers.cloudflare.com/realtime/turn/faq/) | Cloudflare documents free STUN | Use `stun:stun.cloudflare.com:3478`. Keep TURN disabled, even where a usage allowance exists. |
| Build, source and evidence | Local execution, existing hardware and optional free Git hosting | Run tests locally. Store a short compressed demonstration with permission, or link to the public playground. No paid CI requirement. |

**Worked example.** Four active devices publishing 15 small updates per second for ten minutes produce 36,000 incoming WebSocket messages, roughly 1,800 Durable Object request units before overhead. One continuously active 128 MB object for those ten minutes uses about 75 GB-s. Saving all 36,000 updates individually would consume a large part of the daily write budget. Save a drag once on release and a stroke once on completion. Count cleanup, alarms, inserts, indexes and retries in real measurements.

### Application limits

These values are project policy. Define them once in `app/shared/limits.ts`. Enforce them in the Worker or room as well as in the UI.

| Limit | v1 default |
| --- | --- |
| Room lifetime | Two hours from creation, with an expiry warning five minutes before the deadline |
| Membership | Four approved devices including the host, four pending requests, one live connection per member |
| Board | 32 cards including up to eight image previews, 150 ink strokes, 512 points per committed stroke |
| Storage | 512 KiB of serialized board data plus at most eight 128 KiB previews. Keep the full room below 2 MiB including metadata |
| Text and links | Ten shelf entries of at most 4 KiB each. Names up to 32 characters. Plain text only |
| Files | One active original transfer per room, 25 MiB direct, 2 MiB fallback, at most 8 MiB of fallback offers reserved per room |
| Live traffic | 15 combined cursor, drag or ink previews per second per client. Drop superseded samples. Bound all control frames to 32 KiB UTF-8 |
| Abuse control | Per-location approximate Worker limit of 30 room create or upgrade attempts per minute per client network key, plus room and member limits below |

At 80% of a daily allowance, investigate usage in the dashboard, reduce preview frequency and disable new fallback offers with a configuration switch if necessary. This is a manual operating threshold. When a free limit is exhausted, live actions can fail until reset. Show a clear recovery message and a link to `/demo`. Never run a keep-awake service or upgrade automatically. Daily free limits reset at 00:00 UTC, which is 05:30 in India. A service outage can still affect static delivery.

## Setup and first deployment

### Bootstrap a new checkout

Use Node.js 24 LTS, npm, Git, a browser, a second test device and a Cloudflare Free account with a workers.dev subdomain. Run the first block from the folder containing this README. The `app` subdirectory keeps scaffolding away from existing project documentation. On Windows, use `npm.cmd` and `npx.cmd` if PowerShell blocks the script shims.

```sh
node --version
npm --version
git --version
npm create vite@latest app -- --template react-ts
cd app
npm install
npm install zustand zod qrcode.react lucide-react
npm install -D wrangler vitest @playwright/test
npx playwright install chromium
```

If `app/package-lock.json` already exists, enter `app` and use `npm ci` instead of scaffolding. Keep the generated React plugin, ESLint and TypeScript setup. Pin the resolved dependency graph with the lockfile. Ignore `node_modules/`, `dist/`, `.wrangler/`, `.dev.vars*`, local environment files, test reports and browser traces. Keep any public example settings free of secrets.

### Target file map

| Path from project root | Responsibility |
| --- | --- |
| `README.md`, `docs/progress.md`, `docs/release.md` | Build contract, daily handoff and dated evidence |
| `app/src/routes/` | Home, join, room, playground and privacy views |
| `app/src/board/` | Canvas renderer, hit tests, pointer handling, drag and ink overlays, export |
| `app/src/components/` | Device strip, QR dialog, tools, accessible object list, shelf, transfer drawer and inspector |
| `app/src/session/` | Live and local room adapters, state store, capabilities and reconnect state machine |
| `app/src/transfer/` | Peer setup, direct and fallback adapters, file validation, progress and cleanup |
| `app/shared/` | Pure geometry, scene reducer, permissions, schemas, protocol version and limits |
| `app/worker/index.ts` | Public API routes, request limits, origin checks and named export of `RelayRoom` |
| `app/worker/room.ts` | WebSocket lifecycle, validation, sequencing, storage, alarms and transfer routing |
| `app/public/` | Local sample assets with provenance, icons and `_headers` |
| `app/tests/`, `app/e2e/` | Unit and integration tests, multi-context browser tests and fixtures |
| `app/wrangler.jsonc`, `app/tsconfig.worker.json` | Worker binding, routing and a separate type environment for Workers APIs |

### Configure the app

From `app`, create `worker/index.ts` with a default Worker fetch handler and a named `RelayRoom` export extending `DurableObject` from `cloudflare:workers`. Start with `GET /api/health` returning JSON. Route only known methods and paths. Put the following in `app/wrangler.jsonc`. Choose an unused Worker name in your account. Check that the numeric rate-limit namespace is unique there.

```json
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "relay-workspace",
  "main": "worker/index.ts",
  "compatibility_date": "2026-04-15",
  "workers_dev": true,
  "preview_urls": false,
  "observability": { "enabled": false },
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application",
    "run_worker_first": ["/api/*"]
  },
  "durable_objects": {
    "bindings": [{ "name": "ROOMS", "class_name": "RelayRoom" }]
  },
  "migrations": [
    { "tag": "v1", "new_sqlite_classes": ["RelayRoom"] }
  ],
  "ratelimits": [
    {
      "name": "ROOM_ATTEMPTS",
      "namespace_id": "71001",
      "simple": { "limit": 30, "period": 60 }
    }
  ],
  "vars": { "ALLOW_FILE_FALLBACK": "true" }
}
```

This example uses the supported `migrations` declaration for compatibility across Wrangler releases. Keep the existing migration history once deployed. Cloudflare also documents [declarative class exports](https://developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/). Never combine the two flows. Use an SQLite-backed class on Free.

Merge these scripts into `app/package.json`, keeping the Vite template’s `dev`, `lint` and `build` scripts. Create `tsconfig.worker.json` with strict checking, ES2022 or later, module resolution `Bundler`, `noEmit`, the generated `worker-configuration.d.ts` in `types` and `worker` plus `shared` in `include`. Exclude Worker-only APIs from the browser build. Include the shared folder in the app TypeScript project. Keep Playwright tests out of Vitest’s discovery pattern.

```json
{
  "scripts": {
    "types:worker": "wrangler types",
    "typecheck": "npm run types:worker && tsc -b && tsc -p tsconfig.worker.json",
    "dev:worker": "wrangler dev --port 8787",
    "test": "vitest run --dir tests",
    "test:e2e": "playwright test",
    "check": "npm run lint && npm run typecheck && npm test && npm run build",
    "deploy:check": "npm run check && npm run test:e2e && wrangler deploy --dry-run",
    "deploy": "npm run deploy:check && wrangler deploy"
  }
}
```

### Run locally

For the first integration pass, serve the built client and API together. These commands assume the files and scripts above exist. Run all remaining commands from `app`.

```sh
npm run types:worker
npm run build
npm run dev:worker
```

Open `http://localhost:8787` in two isolated browser contexts. Check `/api/health`, a direct navigation to `/demo` and a WebSocket upgrade. Rebuild when changing the UI. For fast UI iteration, run `npm run dev` in another terminal and configure Vite’s `server.proxy` for `/api` to `http://localhost:8787` with `ws: true`. Allow only the exact local Vite origin in local development. Use `location.host` and the current protocol to construct socket URLs. Test the final build on port 8787 without the proxy.

Configure Playwright’s `webServer` to start `npm run dev:worker` on a clean test port with isolated local state, or reuse a verified local server during development. Set the matching `baseURL`. Use separate browser contexts for separate devices. Production credentials are unnecessary for local checks.

### Publish early

1. Confirm the **Workers Free** plan, workers.dev subdomain, intended account and unused Worker name. Authenticate using `npx wrangler login` and verify with `npx wrangler whoami`. Do not commit credentials or put secrets in `VITE_*`.
2. Once the health route, initial tests and static build exist, run `npm run deploy:check`. Resolve errors, check the binding list and inspect the dry run. The dry run cannot prove remote account access.
3. Run `npm run deploy` for the first public smoke test. Use the exact HTTPS URL returned by Wrangler. During development expose only guarded, functional routes. Disable incomplete paths.
4. Open the URL from a phone on Wi-Fi and on cellular. Verify the API returns JSON, navigation routes return the app, and QR links contain the public origin. A phone’s `localhost` points to the phone.
5. Record the URL, account plan, deployment ID and commit. Use the same deployment path on Day 10. A public source repository is optional and separate from hosting.

**No long-lived application secrets are needed for the default design.** Admission uses per-room random credentials generated at runtime. Wrangler authentication belongs on the developer’s machine. `ALLOW_FILE_FALLBACK` is a public policy flag checked on the server, enabled only when its string value is `"true"`.

## Room protocol

### Pairing and authority

| Request | Expected behaviour |
| --- | --- |
| `GET /api/health` | Return `{ "ok": true, "protocol": 1 }` without touching room storage. Never expose a room count or secrets. |
| `POST /api/rooms` | Same-origin JSON with a validated host name and screen dimensions. Generate an eight-character random base32 code and use `env.ROOMS.idFromName(code)` followed by `env.ROOMS.get(id)`. Initialize only if unused, retry a collision, and return the code, host member ID, private resume token and expiry. |
| `GET /api/rooms/<code>/socket` | Require an exact allowed Origin and WebSocket upgrade. Reject invalid codes and expired rooms. The Worker forwards the upgrade to the room. No other client-facing path may initialize or administer a room. |
| Unknown routes and methods | Return bounded JSON errors, `404` or `405`. Apply `Cache-Control: no-store` to the API. Rate-limited attempts return `429` with a retry hint. |

1. Generate codes with `crypto.getRandomValues` and an unambiguous 32-character alphabet. Normalize casing, spaces and hyphens before validating. Put only the code in a QR link such as `/join#ABCD-EFGH`. Read and remove the fragment on arrival. A code locates a room. Host approval grants access.
2. The first socket message must be `join.request` or `session.resume`. New guests receive only their pending status and a server-generated matching label. Send the corresponding label and chosen name to the host. Expire pending requests after 60 seconds. Reject a full or locked room without revealing its contents.
3. Give an approved member a unique ID and a random 32-byte bearer token over HTTPS or WSS. Keep only its SHA-256 digest in private room storage. Keep the raw token in the tab’s `sessionStorage`, indexed by room. Exclude credentials from URLs, invitations, logs, diagnostics and public snapshots.
4. On resume, validate membership, expiry and the token. Bind the new socket to a fresh connection generation and invalidate any old generation. A late close from an older socket must not disconnect the new one. Locking only blocks new guests. Removal revokes the token and cancels active work.
5. The host approves members, changes layout, locks joins, enters panorama and closes the room. Approved members may move objects and contribute content. Limit deletion of another member’s content to the host. Only a file holder may offer its local original. Keep a disconnected host’s role reserved until return or expiry. Existing members can continue while approvals wait.

### Event contract

Keep a versioned discriminated union in `shared/protocol.ts`. A typical client command looks like this. UUIDs are illustrative.

```json
{
  "v": 1,
  "type": "object.drop",
  "opId": "51f2d4ed-ffdd-4c22-8592-4b65594111b2",
  "payload": {
    "objectId": "photo-7",
    "leaseId": "lease-23",
    "objectVersion": 3,
    "layoutVersion": 2,
    "center": { "x": 1780, "y": 510 }
  }
}
```

The room derives the actor from the authenticated socket. A durable event adds `seq`, `actorId`, `opId` and the authoritative result. A rejected command returns `error` with a machine code, related operation ID and a safe message. Never accept a client-supplied host flag, sequence number or sender identity.

| Family | Client messages | Server behaviour |
| --- | --- | --- |
| Session | `join.request`, `join.decide`, `session.resume`, `room.lock`, `member.remove`, `room.end` | Private approvals or errors, then a sanitized `room.snapshot` and membership updates |
| Layout | `screen.resize`, `layout.set`, `device.identify` | Validate dimensions, order and role. Increment `layoutVersion` on geometry changes. Target identify events to one device |
| Objects | `object.add`, `drag.begin`, `drag.move`, `object.drop`, `drag.cancel`, `object.patch`, `object.remove` | Issue a short exclusive lease. Forward previews. Persist only accepted mutations. Reject stale updates |
| Ink and presence | `ink.preview`, `ink.commit`, `ink.remove`, `cursor.move`, `pointer.show` | Batch points. Expire cursors and partial strokes. Persist committed strokes and authorized removals |
| Shelf and scene | `shelf.add`, `shelf.remove`, `panorama.set`, `preview.request` | Bound text, manage the shared camera transform and return requested preview chunks to approved members |
| Files | `file.request`, `file.offer`, `file.accept`, `file.decline`, `rtc.signal`, `file.route`, `file.ack`, `file.cancel`, `file.complete` | Validate the active sender, receiver, transfer ID, phase and route. Unicast only to the intended participant |
| Recovery | `state.request`, `ping` | Return the latest snapshot or corresponding `pong`. Keep diagnostic probes off unless the inspector is visible |

### Data model

Use serializable records with stable identifiers. Keep private credentials in a separate table from data that can be broadcast.

| Record | Minimum fields |
| --- | --- |
| Room | ID, expiry, host ID, lock state, sequence, layout version, axis, device order, optional panorama transform |
| Member | ID, display name, role, viewport dimensions, generation and presence. Store the resume digest privately |
| Card | ID, kind, creator ID, version, centre, width, height, stacking order and kind-specific text, preview ID or original-holder ID |
| Stroke | Group ID, segment ID, author, colour, thickness, ordered world points and commit sequence |
| Transfer | ID, sender, recipient, phase, route, declared byte count, digest, next chunk index, acknowledged bytes, deadline and consent flags |

For a first implementation, store the bounded scene as one versioned record alongside private membership, per-preview records and a bounded recent-operation list. Avoid writing the binary preview cache whenever an unrelated card moves. Add schema version 1 to persisted state and handle incompatible snapshots explicitly.

**Consistency rules**

- Use one pure `reduce(state, command, actor)` function for authoritative changes. Serialize mutations inside the room. Validate the operation, update the version and recent operation IDs, and persist the result atomically before broadcasting. Use SQLite-backed synchronous storage operations inside `ctx.storage.transactionSync`. Complete asynchronous work before the transaction and recheck any affected state inside it.
- Keep the active room state cached after a storage load on wake. Avoid SQL reads on every cursor or drag preview. Keep a rolling window of the last 128 accepted operation IDs with their actor and result sequence. Repeated IDs must not apply twice. Retry only while reconciling the current session. Use stable object IDs, object versions and layout versions to reject stale commands even when other members edit unrelated objects.
- Maintain one room-wide `seq` for changes delivered to every approved client. Private messages and volatile previews never advance it. Ignore old sequences. On a gap, pause edits, request a snapshot and apply newer events in order. Exclude private tokens and file bytes. Split large snapshots into bounded chunks with a snapshot ID, base sequence, part index and total size.
- A drag lease belongs to one member and connection for three seconds, refreshed on movement. Use the room’s time. Handle expiry on the next conflicting action. Track a lease in a small socket attachment so hibernation preserves it. Release on drop, cancellation, disconnect, rotation or removal. Ignore late preview packets by gesture ID and sample number.
- While reconnecting, show the latest accepted scene as read-only. Retry with jittered backoff around 0.5, 1, 2, 4 and 8 seconds, then offer manual retry. On tab resume request a snapshot. Never automatically resubmit an unconfirmed file or a stale drag.

### State, hibernation and cleanup

| Lifetime | What belongs there |
| --- | --- |
| Room storage | Expiry, lock, member IDs and credential digests, approved layout, sequence, bounded cards, ink, shelf, previews, recent operation IDs and reserved fallback quota |
| Per-socket attachment | Phase, member ID, generation, pending deadline, small rate counters, active lease and transfer routing state. Exclude content and raw tokens |
| Browser memory | Original files, object URLs, WebRTC connections, verified downloads, animation samples and unsent text |
| Tab storage | Resume credential and room code. Clear on leave, removal and expiry |
| Server transit only | ICE candidates, session descriptions and explicitly approved fallback chunks. Never persist them or include them in snapshots |

Use `ctx.acceptWebSocket(server)`, `webSocketMessage`, `webSocketClose` and `webSocketError`. Rebuild live membership with `ctx.getWebSockets()` and `deserializeAttachment()` when the room wakes. Call `serializeAttachment()` after a relevant change. Do not keep correctness-critical state exclusively in class fields. Avoid repeating timers and idle server pings.

Schedule one alarm for the earliest pending deadline or hard expiry. Reject unauthenticated sockets after ten seconds, pending joins after sixty, and stale fallback transfers after inactivity. Recalculate the next deadline as state changes. Check expiry on every request as alarms can arrive late. Make cleanup safe to repeat. Close sockets, invalidate membership, release pending work, clear private storage with `deleteAll()` and remove outstanding alarms. A missing room rejects a join until an explicit creation call initializes a new one.

Deletion removes the app’s active room records. Clear local room state when a client next becomes active after expiry. Do not promise forensic erasure or removal of copies already downloaded by recipients. Describe provider retention separately. An interrupted original transfer must restart from the source. If its browser reloads, show **Original unavailable — select file again**. Preserve the shared preview until the room ends or its owner removes it.

## Screen geometry and handoffs

Use **one world coordinate system** and one rectangular viewport per device. All coordinates below refer to the usable board, after subtracting the toolbar and safe areas. Measure with `ResizeObserver`. CSS pixels determine geometry. Device pixel ratio determines rendering resolution only.

### Coordinate contract

For a horizontal strip, give each viewport a logical height of 1,000 units. Set its width to `1000 × cssWidth / cssHeight` and its left edge to the sum of the previous widths. A vertical strip uses a fixed width of 1,000 and cumulative heights. Keep floating-point values until rasterization.

```ts
type View = { x: number, y: number, w: number, h: number }
type Point = { x: number, y: number }

export function toWorld(p: Point, css: { w: number, h: number }, v: View): Point {
  return { x: v.x + p.x * v.w / css.w, y: v.y + p.y * v.h / css.h }
}

export function toLocal(p: Point, css: { w: number, h: number }, v: View): Point {
  return { x: (p.x - v.x) * css.w / v.w, y: (p.y - v.y) * css.h / v.h }
}
```

Subtract the canvas bounding rectangle from `clientX` and `clientY` before calling `toWorld`. Reject zero-sized views. Size the backing canvas at CSS dimensions multiplied by `min(devicePixelRatio, 2)` and set the context transform once. Do not apply the pixel ratio twice.

**Test fixture.** A 1440 × 900 laptop has bounds `[0, 1600) × [0, 1000)`. A 390 × 844 phone to its right starts at world x = 1600 and has width about 462.09. Laptop point `(1440, 450)` and phone point `(0, 422)` meet at `(1600, 500)`. A 200-unit image centred there has 100 units visible on each side. Use half-open rectangles for hit tests and draw all intersecting portions. This model aligns relative positions. Equal physical centimetres would require calibration.

### Implement the handoff

1. **Grab.** Hit-test from front to back, capture the pointer on the canvas and remember the offset from object centre. Keep the original committed transform. Request a lease. Show a local highlight immediately while waiting.
2. **Move.** Render locally each animation frame. Send only the latest world position at up to 15 Hz. On peers interpolate the last two samples over about 60–100 ms. Never wait for a network response to paint the local pointer.
3. **Preview.** When the object overlaps an adjacent viewport, each client clips the same image against its own rectangle. Highlight the live target within a 32 CSS pixel edge zone. Keep the preview translucent until the room accepts a drop.
4. **Pass.** On release in the zone, choose the adjacent connected screen. Preserve the coordinate along the shared edge. Move the object centre far enough inside to be reachable. Shrink an oversized card proportionally to fit within 90% of the target. Offer **Send to device** when the edge is hard to reach.
5. **Flick.** Estimate velocity over the last 80 ms of samples. Start with 900 CSS pixels per second toward the nearest seam within 96 CSS pixels. Clamp travel to one neighbour. Use a short ease-out animation and an instant transition under reduced motion. Tune thresholds on the actual phone.
6. **Commit.** The room validates lease, versions, bounds and target availability. Apply one durable drop. On denial, lost capture before release, `pointercancel`, rotation or disconnect, cancel the preview and restore the last committed pose. Handle the normal lost-capture event after a successful release only once.

On reorder or rotation, derive normalized anchors in each old viewport and map them to the corresponding new viewport. Anchor a card by its centre. Split cross-screen ink at seams and map each segment to its original device. Rehome orphaned content to the host when a screen is removed. Recalculate panorama after the new layout is committed.

### Ink, panorama and the solo demo

- **Ink** — render points locally and batch previews. Simplify on pointer-up, split long paths into bounded segments with a shared stroke ID and persist once per segment. Undo removes the latest group owned by the caller. Erase whole strokes. A new client must see the same committed paths.
- **Pad and pointer** — map `u = x / padWidth` and `v = y / padHeight` into a selected target viewport. Convert to world coordinates with the target rectangle. Laser marks expire locally after about one second. Ink uses the ordinary stroke pipeline.
- **Panorama** — compute `scale = max(worldWidth / imageWidth, worldHeight / imageHeight)`, centre the covered image, then apply the host’s shared pan and zoom. Clip per screen. Use the same preview asset or bundled high-resolution sample on every device. Never stretch the photo differently per screen.
- **Export** — render the committed union of viewports to an offscreen canvas with a four-megapixel cap. Use the local preview cache and `toBlob`. Warn about missing previews, exclude cursors and label exports as board-resolution copies.
- **Playground** — implement a local adapter with `send`, `subscribe` and `close` matching the live adapter. Drive two independent viewports with the production reducer. Keep the demo functional when every request under `/api/*` is blocked. Bundle an original or licensed wide sample with the build.

## File transfer

**A visible card and a delivered file are separate outcomes.** Relay can move the shared preview immediately. Show **Preview only** until the receiving browser verifies the original. A user should never think a source file was deleted, copied to disk or completely delivered just because a card landed.

### Preview pipeline

1. Accept a local file picker, a desktop drop onto the board or `<input type="file" accept="image/*" capture="environment">` on mobile. Always offer a regular picker as an alternative. Show the selected file locally before publishing anything.
2. For a preview, allow JPEG, PNG and WebP only. Check the detected format and dimensions, bound decoding work and re-encode a static bitmap with a long edge of at most 1,280 pixels. Reduce quality or dimensions to stay below 128 KiB. Reject unreasonable pixel counts and handle failed decodes as generic file cards. Do not embed SVG, HTML, PDF or arbitrary file contents.
3. Label the preview and file metadata as visible to all approved room members. Upload a manifest and numbered binary frames of up to 16 KiB including the header over WSS. Validate the declared length, dimensions, type and digest, limit simultaneous assemblies and commit only a complete preview. Clients validate and decode again before rendering. Snapshot data contains preview IDs. Fetch missing assets separately.
4. Keep the original `File` reference on the source browser. Other file types get a generic card. A remote recipient can request the original from an online holder. The source owner confirms the recipient and the recipient accepts before any original bytes are sent.

### Transfer state machine

```mermaid
flowchart TD
    A["Offer"] --> B{"Recipient accepts?"}
    B -->|"Decline or timeout"| X["Stop and clean up"]
    B -->|"Yes"| C["Attempt direct connection"]
    C -->|"Channel opens"| D["Send chunks"]
    C -->|"Timeout or failure"| E{"Small file and both agree?"}
    E -->|"Yes"| F["Forward over WSS"]
    E -->|"No"| X
    D --> G{"Size and digest match?"}
    F --> G
    G -->|"Yes"| H["Enable download"]
    G -->|"No"| X
```

### Direct route

- The sender rejects empty or oversized files before hashing the original locally. The room independently checks the declared size. The room atomically reserves one transfer ID with the sender, receiver, sanitized name, byte count, content type, expiry and SHA-256 digest. The sender alone creates an ordered, reliable data channel. Only the designated pair receives its signaling.
- Configure `iceServers: [{ urls: "stun:stun.cloudflare.com:3478" }]`. Exchange offer, answer and trickled ICE candidates via `rtc.signal`. Queue candidates until `setRemoteDescription` succeeds. Discard signals for old transfer IDs. Start a 12-second connection deadline after acceptance.
- Send the file in order using `File.slice`. Cap a complete message at 16 KiB or the smaller negotiated message limit. Include the header in that budget. Use the same binary codec for the two routes. Acknowledge received bytes every eight frames or on the last frame. Set `binaryType = "arraybuffer"`. Pause above 512 KiB of `bufferedAmount` and continue below 128 KiB using `bufferedamountlow`. Always handle close, error and cancellation while waiting.
- Assemble a bounded Blob and use `crypto.subtle.digest("SHA-256", ...)` to compare against the approved manifest before enabling **Download**. Web Crypto’s digest consumes a complete buffer. Limit concurrent transfers and release redundant buffers to protect mobile memory. A match checks integrity against the manifest, not whether the file is safe.
- Display progress using bytes acknowledged by the receiver. Send final confirmation only after verification. Download through a user-initiated Blob URL, then revoke it when no longer needed. Keep a received original in memory only while the user chooses to retain it in this room.

### Small-file fallback

If WebRTC fails, offer **Send through Relay** only for files up to 2 MiB with room budget remaining and the server flag enabled. Both participants must opt in after seeing that the server will process the bytes. Start over at byte zero. For larger files, show **Direct connection unavailable. Try the same Wi-Fi, a different network or a smaller file.** Keep the board usable.

Use a fixed binary frame format. Byte 0 is protocol version, byte 1 is kind (preview or original), bytes 2–17 carry a 16-byte transfer UUID and bytes 18–21 contain an unsigned big-endian chunk index. Payload starts at byte 22. Check the approved manifest against the assembled byte count and calculate the final partial frame from the remaining bytes. Reject truncated frames, excess bytes, out-of-order indexes, unauthorized senders and unknown IDs before forwarding. Use a separate UUID for each new transfer or preview assembly.

- Reserve the full declared fallback size once, before the first chunk. Charge a cancelled reservation against the 8 MiB room allowance to bound repeated attempts. Store only counters and route metadata.
- Forward each chunk to the approved receiver without storing the body. Require an acknowledgement every eight chunks or at the last chunk. Keep at most eight unacknowledged chunks. Stop on cancellation, revocation, expiry or 20 seconds of inactivity. On process restart, fail closed if transfer state is unavailable.
- Verify the same size and digest as on the direct route. Erase partial buffers and close the peer on failure. Retry starts a new offer. Never redirect a file to the server without explicit consent.

### Security and trust

- Use HTTPS and WSS outside loopback development. Validate the actual request origin against the public application origin for API writes and WebSocket upgrades. Deny missing or foreign origins on browser-only sensitive routes. Enforce membership and role on every message.
- Apply `ROOM_ATTEMPTS.limit({ key })` before dispatching creation and upgrade requests. Derive the coarse network key from trusted platform metadata. Avoid storing raw addresses in application records. The binding is approximate per Cloudflare location. Reject excess unauthenticated upgrades before accepting sockets and cap unverified connections at four per room. Use strict room limits independently.
- Bound each socket to 30 control messages per second with a small burst allowance and five durable edits per second. Apply independent binary byte and acknowledgement limits so file traffic cannot flood the room. Reject invalid schemas, nonfinite coordinates, foreign object references, unexpected frame kinds and over-budget allocations. Close repeat offenders.
- Render text as text. Allow only explicitly opened HTTP or HTTPS links with `noopener noreferrer`. Strip path separators and control characters from filenames. Force downloads for unknown types. Never auto-open or execute a received file.
- Put `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff` and an app-specific Content Security Policy in `public/_headers`. Restrict scripts to local code, images to local assets and allowed Blob or data URLs, connections to the app and its exact WSS origin, and embedding with `frame-ancestors 'none'`. Set API headers in Worker code separately. Test on the deployed hostname.
- Direct data channels use WebRTC transport encryption. Approved peers may learn network information during connection setup. The Worker can see room content, previews, clipboard entries, signaling and explicitly forwarded files. **Do not advertise end-to-end encryption for the workspace.** Use this with people you trust. Removing a peer cannot retract data already shared.
- Keep payloads, camera images, credential material, SDP, ICE candidates and room codes out of analytics and logs. Avoid third-party scripts. Use sanitized, local diagnostics. Redact credentials and personal files from recordings and test traces.

## Browser and network limitations

Design within browser permissions. Every feature should have a visible recovery path.

| Constraint | Implementation response |
| --- | --- |
| One operating-system pointer cannot continue on an unrelated phone | Capture the pointer inside Relay. Synchronize a virtual object, commit an edge crossing and allow a fresh touch on the receiving screen. The pointer itself stays local. |
| Physical device position and pixel density are uncertain | Let the host arrange screens. Normalize the board dimensions. Offer optional scale adjustment later. Never infer centimetres from device pixel ratio. |
| Browser gestures compete with canvas drags | Use `touch-action: none` only on the board, pointer capture and cancellation handling. Keep a button-based send action away from system gesture zones. |
| Silent clipboard reads and background copies are unreliable | Provide a paste field and explicit **Share** and **Copy** actions. Use Clipboard API on HTTPS when allowed. Otherwise offer selectable text and the native copy menu. |
| Cameras and downloads vary across browsers | Prefer the native camera picker with a normal picker fallback. If adding a live preview, request permission only on interaction and stop every media track afterward. Always offer a user-initiated save. |
| NATs, VPNs and firewalls can block direct WebRTC | Keep room sync independent of WebRTC. Use the consent-based small-file route or show the exact direct-only limitation. STUN cannot guarantee a connection. |
| Sleeping tabs lose timers and sometimes sockets | Handle `visibilitychange`, `pageshow`, network changes and close events. Revalidate membership, refresh state and discard stale previews. No background transfer guarantee. |
| A slow network can backlog cursor updates | Coalesce movement, cap rates and skip stale previews when the socket buffer grows. Never discard committed edits silently. Resync if sequence continuity is lost. |
| Free quotas or a failed deploy can interrupt live rooms | Keep `/demo` independent. Handle non-JSON failures, failed upgrades and request timeouts. Show retry and a clear live-service status. |
| Remote imagery can prevent PNG export | Use local sample art and room-provided decoded previews. Never fetch arbitrary pasted URLs into the canvas. |

### Diagnostics that help during an interview

Measure round-trip time using a matching ping ID and `performance.now()` on one client. Report the median and p95 from a bounded sample with its count. Calculate throughput as acknowledged bytes divided by measured elapsed time. Label the room connection and the file route separately. Record actual device models, browsers, networks and sample sizes. Never label a ping as one-way latency or show hard-coded “excellent” results.

## Ten-day plan

Plan for one developer using AI assistance for roughly 7–8 focused hours a day, about 75 hours in total. Day 1 is the first actual build day. The deadline includes deployment. The schedule is ambitious. The first live deployment belongs on Day 1 so account access and mobile networking cannot become last-day surprises.

| Day | Hours | Deliverable | Evidence required before moving on |
| --- | ---: | --- | --- |
| [1](#day-1) | 7 | Running application and public test origin | Clean build, JSON health check, phone opens HTTPS |
| [2](#day-2) | 8 | Pairing and room lifecycle | Two independent clients, unauthorized joins blocked |
| [3](#day-3) | 8 | Cross-screen geometry and object movement | Real rectangle crosses both directions with no duplicate |
| [4](#day-4) | 8 | Photos, previews and polished handoffs | Real photo crosses laptop and phone, including flick and send |
| [5](#day-5) | 8 | WebRTC original transfer | Accepted file verifies, rejection and cancellation work |
| [6](#day-6) | 8 | Fallback, shared shelf and recovery | Forced direct failure, size cap, reconnect and cleanup pass |
| [7](#day-7) | 8 | Whiteboard, phone tools, panorama and export | Two people draw, phone points and exported PNG matches |
| [8](#day-8) | 7 | Solo playground, accessibility and visual polish | Demo works with the API blocked. Freeze features |
| [9](#day-9) | 7 | Release candidate and full test pass | Physical device evidence, security checks and no critical defects |
| [10](#day-10) | 6 | Public v1.0 and portfolio handoff | Fresh visitor can use the deployed URL. Record proof and rollback version |

### Day 1

**Get a real URL.** Inspect the project, initialize version control if absent, scaffold the app, establish shared types and configure the Worker. Build home, join and demo routes, a minimal room page and health endpoint. Add Vitest and a Playwright smoke test. Confirm free account settings, deploy and visit from the target phone. Save baseline quota readings and deployment ID. If authentication is pending, continue testing locally and flag the missing public check.

### Day 2

**Make admission reliable.** Build the room coordinator, QR and manual code flows, pending and approved states, host actions, expiry alarm, resume credentials and origin checks. Add a test-only short room lifetime locally. Exercise denial, lock, removal, wrong roles, expiry and reconnect from another tab. Publish the guarded pairing flow. Confirm that a pending guest receives no board data.

### Day 3

**Prove the central interaction.** Unit-test both coordinate transforms and the numeric seam fixture. Build two views of one scene, manual arrangement, the viewport renderer and live cursor sampling. Move a simple rectangle over real WSS using leases and one committed drop. Test simultaneous grabs, rotation and a lost connection during a drag. Do ten consecutive round trips on the laptop and phone before investing in animation.

### Day 4

**Finish the photograph demo.** Add the sample asset, local image decoding, preview transport and cache, photo picker, camera capture and file cards. Complete edge clipping, ghost preview, directional flick, send menu, reorder, resize and recovery from cancelled gestures. Make a short real-device recording for internal review. A newly approved third client must see the correct committed image.

### Day 5

**Deliver the original.** Implement the file state machine, route-specific consent, peer signaling, binary codec, flow control, progress and digest checks. Test small images, a PDF and a generated 25 MiB fixture on compatible peers. Ensure a declined offer transfers zero original bytes. Simulate an interrupted channel. Preserve the board when a file fails.

### Day 6

**Handle adverse conditions.** Build the capped WSS fallback with dual consent, route labels, strict byte accounting and a server switch. Force a direct failure locally and verify a 2 MiB fallback succeeds, a 2 MiB plus one byte fallback is refused, and retries cannot exceed the room budget. Finish the text shelf, notes, copy fallback and network recovery. Verify a browser reload restores the board while an unavailable original is labelled accurately.

### Day 7

**Complete creative tools.** Build stroke previews, bounded commits, erasure, grouped undo, pad mode, laser pointer, panorama and export. Share geometry functions with the existing renderer. Test a stroke crossing the seam, concurrent ink, rotating a phone, and a large panorama with a nonmatching aspect ratio. Verify export resolution and content.

### Day 8

**Finish the recruiter experience.** Reuse production components for the two-viewport local demo. Add accessible object controls, responsive layout, theme support, permission-denied states, privacy copy, measured connection inspector and empty states. Test the demo at 320 px, 390 px and desktop widths with the API blocked. Freeze feature development. Remove placeholder actions and decorative statistics.

### Day 9

**Break the release candidate.** Run the test matrix below. Use four independent clients for the membership ceiling, two real devices for the physical handoff, and a test deployment for network changes. Check refresh, quota failure UI, corrupt chunks, authorization, hibernation, mobile memory and expiry. Fix regressions. Save the last known-good version, measured results, supported browser list and unresolved limitations.

### Day 10

**Release and verify.** Start from a clean checkout and lockfile. Run the release commands, confirm Free again, deploy and follow the complete acceptance script on the returned public URL. Retest after any fix. Record a concise physical demonstration, update this README’s status and links, publish the portfolio entry and tag the tested commit `v1.0.0` only when the release checklist passes. Reserve the final two hours for rollback or urgent fixes.

### If the schedule slips

- **Day 3 failure** — keep a fixed laptop-left and phone-right fixture until coordinate and lease tests pass. Postpone styling and optional effects. Restore layout controls before the full release.
- **Day 5 failure** — isolate signaling in a two-peer test harness. Finish explicit small-file fallback while debugging the direct route. Keep the direct transfer requirement visible.
- **Day 8 failure** — freeze scope anyway. Spend the remaining time on the acceptance matrix. Cut decorative transitions and extra themes before any correctness or consent checks.
- **Day 10 failure** — retain the last safe deployment. If only the playground is safe, publish it with a clear preview label and disable broken live entry points. Record missing features and mark the release incomplete. Never call that full v1.0.

## Verification matrix

| Area | Test | Pass condition |
| --- | --- | --- |
| Geometry | Round-trip local to world to local across portrait, landscape, both axes and different device pixel ratios | Less than one CSS pixel error. The seam fixture passes. Rotation keeps content reachable |
| Membership | Host plus three clients, fifth join, concurrent approvals, lock, revoked token and expired code | Never more than four approved clients. No snapshot or signal reaches an unauthorized peer |
| Concurrency | Same object grabbed in two contexts, other object edited concurrently, late drop and repeated operation ID | One winning lease and one durable commit. No unrelated edit is lost |
| Handoff | Ten round trips with a real laptop and phone, mouse and touch, flick and button, then remove the target | No duplicate or missing card. Target loss restores the last valid position |
| Recovery | Disconnect Wi-Fi, background the phone, reload, resume after an idle period and reconnect after a test deployment | Correct role and canonical scene return. No stale pointer, lock or false delivery |
| Files | 1 byte, chunk boundary, 2 MiB, 2 MiB + 1 byte, 25 MiB and 25 MiB + 1 byte. Duplicate, missing or corrupted chunk, cancellation and declined consent | Only allowed sizes and routes succeed. Match the original hash. Failed files never enable download |
| Privacy | Invalid Origin, fake role, foreign room ID, excessive messages, oversize inputs, hostile filename and a text snippet containing markup | Rejected safely or rendered literally. No private content in logs or public snapshots |
| Board | Concurrent drawing, undo, erasure, laser, pad, camera denial, panorama and PNG export | Correct peers see the intended content and export omits temporary overlays |
| Playground | Block API traffic and WebSocket creation, use keyboard only, then reduced motion and touch | All advertised demo actions work without creating a room or making a live request |
| Deployment | Open direct links, refresh, inspect response headers, simulate a failed upgrade and a non-JSON quota error | Navigation works, API fails visibly and the playground remains accessible |
| Resource use | Hold a four-client session for ten minutes, then idle and expire a disposable room | Record usage deltas, confirm no idle timer loop and verify active room data is removed |

### Failure diagnosis

| Symptom | First checks |
| --- | --- |
| QR loads the phone’s own localhost | Build the QR from the deployed page’s origin, verify the address on the host and regenerate after changing deployments. |
| A socket request returns HTML | Check the exact `/api/*` routing rule, upgrade headers, Vite proxy and the Worker’s Origin allowlist. Inspect the status without logging private messages. |
| Users vanish after an idle period | Restore attachments on wake, rehydrate stored room state and ignore stale socket generations. |
| A photo jumps or stretches at a seam | Compare usable board bounds, layout version, pointer offset and DPR handling against the numeric fixture. |
| Direct transfer remains at zero bytes | Inspect signaling order, queued candidates, the chosen channel and peer connection state. Trigger the documented timeout and consent flow. |
| Live mode fails but the demo works | Check Worker and room quotas, the current deploy, URL and health route before assuming a client bug. A healthy API alone does not prove room storage is available. |

**Testing priority.** Run Vitest for pure functions and room rules, then Playwright against the local Worker using independent contexts. Test real WebRTC on the public origin. Use browser automation for layout coverage, not as a substitute for physical camera, clipboard, mobile networking or touch tests. Treat Safari and Firefox as best-effort until tested. If available, add WebKit and Firefox runs with `npx playwright install webkit firefox`.

**Quality targets.** Aim for local pointer feedback on the next frame and a stable 50–60 fps while dragging on the reference laptop. Aim for a visible remote preview within 200 ms on the reference Wi-Fi. Measure with a high-frame-rate recording of both devices in one shot, from first local movement to the first remote update. Publish the median and p95 with sample size and conditions, or report that the metric was not measured.

## Release checklist

Run from `app` after replacing the test scaffolding with real checks. Configure the tests to use local Worker state. Never run automated expiry, quota or destructive tests against public users.

```sh
npm ci
npx playwright install chromium
npx wrangler whoami
npm run deploy:check
npm run deploy
```

The deploy command intentionally repeats the checks. A successful CLI exit proves upload, not usability. Complete the following from the public site.

- [ ] Confirm the intended account is on Workers Free and no billable dependencies were enabled.
- [ ] Visit home, join, playground and privacy in a fresh browser. Refresh each route. Check a direct `/api/health` request for JSON.
- [ ] Scan the public QR code on a physical phone, approve it, change the layout and pass a photo in both directions.
- [ ] Download an original and verify its contents. Exercise the small-file fallback, rejection and cancellation.
- [ ] Share text, draw from the phone, enter and exit panorama, export the board and recover after a network interruption.
- [ ] Verify four-client behaviour, access controls, safe errors, expiry and the fallback-disabled state.
- [ ] Check the keyboard path, focus, mobile safe areas, reduced motion, real progress indicators and the offline-backend playground.
- [ ] Inspect the public build for exposed secrets, broken links, placeholders, console errors and unlicensed assets. Remove development-only switches.
- [ ] Record the deployment version, commit, URL, free-plan status and evidence. Update the portfolio and top of this README. Include a concise known-limitations section.
- [ ] Test the published link from outside the developer’s signed-in browser. Confirm the landing page requires no account.

### Rollback and recovery

Keep the previous known-good Worker version ID and matching source commit. For a compatible code regression run `npx wrangler rollback`, select the tested version and repeat the public smoke checks. A rollback does not restore stored data. Durable Object lifecycle changes can prevent rollback. Keep the same class and compatible state schema throughout the ten days. If rollback is unavailable, deploy a compatible fix or a static maintenance screen with the playground available. Never delete a live namespace to fix a code regression.

### Portfolio walkthrough

Record the actual screens together, with personal files and live credentials hidden. In about 45 seconds, show a QR join, a photograph split across the seam, a flick back, phone annotation, verified receipt and the connection inspector. End with the one-screen demo link. Explain how the room orders edits, why only settled state is persisted and how the fallback protects the $0 constraint. Use only measured results in résumé bullets.

### Release record

| Evidence | Value to enter after verification |
| --- | --- |
| Live application and playground | Pending public deployment |
| Source commit, release tag and deployment ID | Pending |
| Previous known-good deployment | Pending |
| Test date, device models, OS and browser versions | Pending |
| Ten round trips, file sizes, digests and route outcomes | Pending |
| Performance samples and free-tier usage deltas | Pending |
| Known limitations and follow-up issues | Pending actual testing |
| Recording and project write-up | Pending |

## Implementation references

Pricing and browser capabilities can change. Check the provider references when a constraint changes. The exact file sizes, timeout values, device counts and performance targets in this README are product decisions.

- **Deployment** — [Vite setup](https://vite.dev/guide/), [Worker CLI guide](https://developers.cloudflare.com/workers/get-started/guide/), [workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/), [SPA routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/), [static headers](https://developers.cloudflare.com/workers/static-assets/headers/), [type generation](https://developers.cloudflare.com/workers/languages/typescript/) and [rollback constraints](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/).
- **Live state** — [Durable Objects setup](https://developers.cloudflare.com/durable-objects/get-started/), [WebSocket hibernation](https://developers.cloudflare.com/durable-objects/best-practices/websockets/), [SQLite storage](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/), [alarms](https://developers.cloudflare.com/durable-objects/api/alarms/) and [rate limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/).
- **Browser capabilities** — [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events), [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API), [camera permission](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) and [WebSocket buffering](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket).
- **File transport** — [WebRTC connectivity](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Connectivity), [data channels](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Using_data_channels), [buffer threshold](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel/bufferedAmountLowThreshold), [STUN endpoint](https://developers.cloudflare.com/realtime/turn/) and [TURN limitations](https://webrtc.org/getting-started/turn-server).
- **Defensive engineering** — [OWASP WebSocket Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html) and [Web Crypto digest](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest).
