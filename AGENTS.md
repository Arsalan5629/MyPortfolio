# Project Context & Personalization Guidelines: Arsalan Abro Portfolio

## Context & Core Vision
This repository powers **Arsalan Abro's personal portfolio**. Visitor-facing identity, project details, education, experience, skills, credentials, contact links, and assistant responses must represent Arsalan and remain grounded in verified evidence. Do not turn the site into a generic template or use another person's identity or accomplishments.

The canonical structured profile and project facts live in `content/portfolio.json`; generated SQLite and vector-search artifacts must be kept in sync with it. Components may contain presentation copy, but personal claims and factual details must come from verified evidence.

> [!NOTE]
> **Evidence and attribution**: Do not invent dates, internship projects or duties, certifications, languages, achievements, or individual tasks for collaborative work. The Tracker Failure Simulator is credited as collaboration with Noman Ali; public history does not establish Arsalan's task-level contribution. The QBS Co. internship is verified, but specific responsibilities and dates are not. Languages remain unpublished pending confirmation. The user-provided resume is published as `public/resume.pdf` and linked from the homepage Resume section.
>
> The sole portfolio dataset is `content/portfolio.json`. Do not create a duplicate profile dataset.

---

## Portfolio Data Principles

1. **Verified facts**:
   - Do not add unsupported names, URLs, dates, responsibilities, statistics, credentials, or personal claims.
   - Use the structured dataset for profile, project, experience, education, skill, and credential facts. Keep presentation copy accurate when written in components.
   - Credit collaborative work accurately and distinguish it from independent projects.

2. **Single Source of Truth & Pipeline Flow**:
   - **Source Data**: Structured JSON file in `content/portfolio.json`.
   - **Relational Storage**: Ingested and synchronized into SQLite (`portfolio.db`) for structured relational querying.
   - **Vector Embeddings**: Processed into vector embeddings (semantic/vector store) to power AI portfolio chat, semantic search, and contextual retrieval.
   - **Presentation Layer**: Keep generated data fresh after profile-content changes; do not make visitor-facing facts contradict it.

3. **Preserve the application architecture**:
   - Keep existing routes, accessibility, responsive behavior, and deployment configuration working when personalizing or changing the site.
   - Avoid unrelated cleanup that would remove a useful application feature.

---

## Peer-to-Peer (P2P) Direct Communication System
The portfolio includes a native, serverless-capable **Peer-to-Peer (P2P) direct communication system** connecting visitors directly with Arsalan over **WebRTC DataChannels**:

1. **Zero Central Chat Servers & Dual-Mode Signaling**:
   - WebRTC `RTCDataChannel` establishes a direct browser-to-browser data conduit with zero third-party messaging backends or recurring SaaS costs for message transport.
   - A lightweight Next.js route (`/api/p2p/signal`) serves solely as an initial signaling mailbox for WebRTC SDP offer/answer/ICE exchange and instant fallback relay during handshakes.
   - **Dual-Mode Peer Discovery & Rendezvous Engine** (`lib/p2p/signalingStore.ts`):
     - **Mode A: Stateless Serverless Deployment (Vercel / AWS Lambda)**:
       Uses Upstash Redis REST (`UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`) via native HTTPS `fetch` (zero additional npm packages) to provide cross-container shared signaling state, atomic pipeline dispatch, and auto-expiring keys (60s signal TTL, 240s presence TTL).
     - **Mode B: Persistent Server Deployment (Docker / VPS / Railway)**:
       Uses zero-dependency in-memory Map bus with sliding TTL pruning. Automatically active when Upstash credentials are not configured or when `P2P_SIGNALING_MODE='memory'` is set.
     - **Zero Hardcoded Credentials**: Upstash credentials are provided at deployment time via environment variables and never checked into source control.

2. **Deterministic SQLite-Driven Channel Derivation**:
   - The public channel ID is derived dynamically from the active SQLite database (`portfolio.db` -> `getEntity('profile')` email) using SHA-256 (`deriveChannelId`).
   - Zero hardcoded email addresses, owner names, or channel IDs exist in UI components or client-side bundles.

3. **1-to-N Multi-Visitor Isolation & Chatrooms**:
   - Multiple visitors can chat simultaneously. Each visitor introduces their name to open a dedicated private session.
   - On the host dashboard (`/direct`), the owner sees individual visitor chatrooms with unread counters, live presence indicators, and activity timestamps.
   - Host replies are cryptographically addressed and routed **strictly to that visitor's private session**.

4. **Real-time Delivery & Read Receipts**:
   - Single tick (✓ `sent`): Message transmitted by visitor or host.
   - Double tick (✓✓ `delivered`): Received by the recipient's browser.
   - Blue double tick (✓✓ `read`): Recipient has actively focused and viewed the chatroom.

5. **Voice Note Audio Messaging**:
   - Mobile and desktop friendly "press & hold to record" interaction with hands-free lock and discard gestures.
   - Interactive waveform audio player with scrub bar, elapsed time, and 1x / 1.5x / 2x speed toggles.
   - Sent directly over WebRTC DataChannel / relay as Opus-encoded audio.

6. **Responsive Host Console & Entry Points**:
   - Dedicated `/direct` route for the portfolio owner, protected by an owner secret key HMAC signature (`generateHostProof`).
   - Responsive layout: Master-detail drill-down on mobile phones (`< 768px`), dual-pane sidebar on tablets and desktops.
   - Clickable `/direct` entry points embedded in the chat widget header, mode selector, and mobile navigation drawer.

7. **Mobile PWA & 24/7 Background Host Execution (Android)**:
   - **Step-by-Step Host Setup**:
     1. **Install PWA**: Open the portfolio in mobile Chrome → tap menu (⋮) → **Install app** (or **Add to Home screen**).
     2. **Battery Unrestricted**: Long-press the installed app icon on home screen → **App info (ℹ)** → **Battery** (or **App battery usage**) → select **Unrestricted** (prevents Android from killing background networking).
     3. **Activate Background Mode**: Open the portfolio → go to `/direct` → log in → ensure **Background Mode: Active** (`🟢`) is toggled on.
   - **Keep-Alive Mechanism**: Uses an inaudible audio loop with the HTML5 Media Session API (`navigator.mediaSession`) and inline Web Worker interval timers (`createResilientInterval`) to grant the PWA background media execution privileges on Android, maintaining live WebRTC DataChannels and 18-second heartbeats (`HOST_ONLINE_TTL_MS = 75s`) with screen locked.
   - **Push Alerts & Wake Lock**: Features native system notifications via Service Worker (`notificationclick` focuses `/direct`) and Screen Wake Lock API (`navigator.wakeLock`) for desk charging docks.

---

## Primary Audience & Goal
1. **Recruiters and hiring teams**:
   - Review Arsalan's verified education, internship, skills, projects, and credentials.
2. **Potential collaborators**:
   - Explore his documented software, computer-vision, AI, and Generative AI project work.

---

## Contact & Engagement Handling
- Read the email from `profile.email` and social/repository URLs from `profile.links` in `content/portfolio.json`.
- Use the configured deployment URL for canonical and social metadata.
- Do not substitute example or placeholder contact details in visitor-facing content.

---

## Guidelines for AI Assistant & Contributors
- **Strict Evidence Alignment**: Query SQLite and vector context before generating responses; never invent or assume credentials not present in the ingested dataset.
- **Fast Navigation & Discoverability**: Guide visitors dynamically to case studies, interactive apps, live demos, and architecture breakdowns configured in the data store.
- **Graceful Fallbacks**: Ensure robust default fallbacks when optional JSON fields or contact links are omitted by the user.
- **LLM Response Format & Real-time Streaming**:
  - Conversational LLM models (e.g. Qwen, SmolLM) generate responses in **Markdown** with dynamic hyperlinks (`[Label](url)` and internal routes like `[Project Name](/projects/slug)`), strictly derived from verified FACTS.
  - Streaming is applied **strictly to LLM-based neural models**. Deterministic keyword search and vector embedding retrievers do not use token streaming.
