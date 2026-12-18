# Arsalan Abro | Personal Portfolio

[![Live Portfolio](https://img.shields.io/badge/LIVE_PORTFOLIO-Visit-00C9A7?style=for-the-badge)](https://arsalan5629.github.io/MyPortfolio/)
[![GitHub Repository](https://img.shields.io/badge/GitHub-View_Source-181717?style=for-the-badge&logo=github)](https://github.com/Arsalan5629/MyPortfolio)

![GitHub repo size](https://img.shields.io/github/repo-size/Arsalan5629/MyPortfolio?style=flat-square)
![GitHub last commit](https://img.shields.io/github/last-commit/Arsalan5629/MyPortfolio?style=flat-square)
![GitHub stars](https://img.shields.io/github/stars/Arsalan5629/MyPortfolio?style=flat-square)

A responsive Next.js portfolio for Arsalan Abro, a Computer Science student focused on practical AI, computer-vision, and backend applications.

**Live portfolio:** https://arsalan5629.github.io/MyPortfolio/

## Highlights

- Verified portfolio data sourced from `content/portfolio.json`
- SQLite-backed profile and project data through `portfolio.db`
- Semantic search and portfolio assistant with local embeddings
- Project, skill, education, experience, and credential views
- AI portfolio chat with streaming LLM responses
- Command menu and portfolio-wide search
- Serverless-capable WebRTC P2P direct chat
- Private host console for managing visitor conversations
- Voice notes, delivery receipts, unread counts, and read receipts
- Optional PWA background mode, notifications, and wake lock
- Responsive desktop, tablet, and mobile layouts
- Docker deployment and automated GitHub Pages builds

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 15 | Application framework and routing |
| React 19 | Interactive user interface |
| TypeScript | Type-safe application code |
| SQLite / better-sqlite3 | Structured portfolio data |
| Transformers.js / vector embeddings | Semantic portfolio search |
| WebRTC | Direct browser-to-browser communication |
| Upstash Redis REST | Optional serverless P2P signaling state |
| Docker | Containerized production deployment |
| GitHub Actions | Validation and GitHub Pages deployment |

## Featured Work

| Project | Summary | Repository |
|---|---|---|
| VisionDetect AI | Browser-based image and video detection with configurable YOLO11 inference | [Source](https://github.com/Arsalan5629/VisionDetect-AI) |
| GenAI ChatBot | Streamlit chatbot with Mistral, LangChain, and PostgreSQL chat history | [Source](https://github.com/Arsalan5629/GenAi-ChatBot) |
| Mistral LangChain Chatbot | Terminal chatbot with Mistral AI and LangChain conversation history | [Source](https://github.com/Arsalan5629/mistral-langchain-chatbot) |
| FastAPI + PostgreSQL | REST API with FastAPI, SQLAlchemy, and PostgreSQL | [Source](https://github.com/Arsalan5629/FastApi-Postgres) |
| DNA Sequence Similarity Scanner | Flask application for DNA sequence comparison | [Source](https://github.com/Arsalan5629/DNS-Similarity) |
| Prompt Library | Organized collection of reusable prompt examples | [Source](https://github.com/Arsalan5629/prompt-library) |

## Local Development

### Prerequisites

- Node.js 22
- npm

### Setup

```bash
git clone https://github.com/Arsalan5629/MyPortfolio.git
cd MyPortfolio
npm install
npm run dev
```

Open `http://localhost:3000`.

Before building or starting the application, keep the canonical JSON, SQLite database, and vector index synchronized:

```bash
npm run validate
npm run index
npm run build
npm run start
```

Use `npm run typecheck`, `npm run lint`, or `npm test` for targeted verification.

## Data and Search Pipeline

`content/portfolio.json` is the sole canonical source for portfolio facts. Generated data must remain synchronized with it:

1. Validate the content structure with `npm run validate`.
2. Generate `portfolio.db` and vector-search artifacts with `npm run index`.
3. Build the Next.js application.
4. Keep visitor-facing components aligned with the verified data.

Do not add profile facts, projects, credentials, dates, or responsibilities outside `content/portfolio.json` without verified evidence.

## P2P Direct Communication

The portfolio can host direct browser-to-browser conversations over WebRTC DataChannels.

- `/direct` is the private owner console
- `/api/p2p/signal` provides SDP/ICE signaling and relay fallback
- The public channel is derived from the active portfolio profile email
- Visitor sessions are isolated in separate chatrooms
- Text, Opus voice notes, read receipts, unread counts, and presence are supported
- Persistent deployments can use an in-memory signaling store
- Serverless deployments can share signaling state through Upstash Redis

Copy `.env.example` to `.env.local` for optional configuration. P2P signaling uses `P2P_SIGNALING_MODE`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN`. Protect the host route with `P2P_HOST_SECRET` and optional host alerting with `P2P_ALERT_WEBHOOK_URL`.

GitHub Pages is a static deployment and intentionally omits server-backed routes, including `/direct` and `/api/p2p/signal`. Run the full Next.js server with Docker or on a persistent/serverless Node.js host for P2P features.

## Analytics

The optional analytics dashboard is available at `/analytics`. Configure credentials with:

```text
ANALYTICS_ADMIN_EMAIL
ANALYTICS_ADMIN_PASSWORD
ANALYTICS_ADMIN_SECRET
ANALYTICS_SNAPSHOT_DIR
```

Authentication is enforced server-side with an HttpOnly, signed session cookie.

## Docker

The Docker image runs on port `80` internally and maps it to host port `8080`.

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f portfolio-os
```

Open `http://localhost:8080`.

Stop the container with:

```bash
docker compose down
```

## Deployment

The GitHub Actions workflow validates the portfolio content, builds the static export, and deploys `out/` to GitHub Pages.

Server-only pages and APIs are omitted from the GitHub Pages build. Use Docker or a compatible Node.js host for the complete application, including P2P direct chat and analytics.

## Project Structure

```text
.github/workflows/    GitHub Pages deployment
app/                  Next.js routes and API handlers
components/           Reusable UI and feature components
config/               Portfolio source and deployment configuration
content/              Canonical portfolio JSON
docs/                 Additional project documentation
hooks/                React hooks
lib/                  Database, indexing, P2P, search, and server utilities
public/               Static assets
scripts/              Validation and indexing tools
styles/               Global and shared styles
tests/                Validation and behavior tests
types/                Shared TypeScript types
```

## About Arsalan

Arsalan Abro is a BS Computer Science student at Mohammad Ali Jinnah University in Karachi. His interests include artificial intelligence, computer vision, generative AI, large language models, prompt engineering, backend development, and software engineering.

## Contact

- Email: [arsalanabro1989@gmail.com](mailto:arsalanabro1989@gmail.com)
- GitHub: [Arsalan5629](https://github.com/Arsalan5629)
- LinkedIn: [Arsalan Abro](https://www.linkedin.com/in/arsalan-ali-08b74b282/)
- Portfolio: https://arsalan5629.github.io/MyPortfolio/

---

Designed and developed by Arsalan Abro.
