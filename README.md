# Orbit — Agentic AI System

**One mission. A coordinated team of specialized agents.**

An interactive multi-agent workbench built with Next.js and React. Orbit turns a request into a dependency-aware plan, executes independent steps concurrently, collects tool results and streams a final report into an observable chat workspace.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs) ![React](https://img.shields.io/badge/React-19-149eca?logo=react) ![Tests](https://img.shields.io/badge/tests-6%20passing-22c55e)

## Live demo

[Launch Orbit on Vercel](https://agentic-ai-system-delta.vercel.app/) · [Source code](https://github.com/sahim99/agentic-ai-system)

The production demo was verified with a real calculation and Wikipedia retrieval. Protected model mode and Supabase persistence require configuration.

## Workspace

<!-- Actual screenshots captured from the running Next.js application. -->

![Orbit workspace](docs/images/orbit-dashboard.png)

![Orbit mission console](docs/images/orbit-run.png)

## What it does

- **Adaptive coordination:** a model creates up to six specialized tasks with explicit dependencies; the executor validates the graph and runs ready tasks concurrently (up to three).
- **Real tools:** constrained arithmetic parser; public Wikipedia retrieval in demo mode; optional Tavily web search for protected AI mode. Sources are shown with their original links.
- **Observable execution:** streamed plan, individual agent status, intermediate results, sources and final answer; failed dependencies skip downstream tasks instead of fabricating a success.
- **Premium workspace:** responsive mission console, conversation context, session history, copyable reports and cancelable streaming.
- **Vercel-ready:** frontend and bounded API execution are in one root-level Next.js application. No always-on Python or Redis processes required.
- **Optional storage:** dedicated Supabase Postgres table for protected completed AI runs. The schema denies direct anonymous/authenticated access. The example does not yet provide multi-user accounts or durable cross-device chat rehydration.

## Architecture

```mermaid
flowchart LR
    U[React workspace] --> API[Next.js run route]
    API --> P[Coordinator / validated task DAG]
    P --> E[Bounded concurrent executor]
    E --> R[Research tool]
    E --> C[Calculator]
    E --> A[Model specialist]
    R --> S[Source-backed synthesis]
    C --> S
    A --> S
    S -->|NDJSON events| U
    S -. protected mode, optional .-> DB[(Supabase)]
```

The coordinator and specialized-agent pattern is inspired by the [LangChain deployment cookbook](https://github.com/langchain-ai/deployment-cookbook). Orbit uses its own bounded DAG executor and HTTP streaming protocol, not a copy of the cookbook. The original Python FastAPI / Redis / Streamlit implementation remains available under `legacy-python/` for historical comparison.

## Quick start

Requirements: Node.js 20.9+ and npm.

```bash
npm ci
npm test
npm run dev
```

Open `http://localhost:3000`. Demo mode works without API credentials and executes actual arithmetic and Wikipedia queries. It uses deterministic tool selection, **not an LLM**, so arbitrary synthesis, planning and model-based analysis require AI mode.

### Enable protected AI mode

Copy `.env.example` to `.env.local` and configure these server-only settings:

| Variable | Purpose |
|---|---|
| `OPENAI_API_KEY` | Model API key; never expose in frontend |
| `OPENAI_MODEL` | Chat model, defaults to `gpt-4.1-mini` |
| `APP_ACCESS_TOKEN` | Private live-mode token; generate with `openssl rand -hex 32` |
| `TAVILY_API_KEY` | Optional live web search; otherwise Wikipedia |
| `SUPABASE_URL` | Optional dedicated project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional server-only run persistence credential |

Copy `supabase/schema.sql` into the SQL editor of a **dedicated** Supabase project if run storage is needed. Never commit environment secrets. Live mode asks for the workspace access token; public demo mode does not spend model tokens or perform authenticated actions. The service has a 50-second execution budget; long-running job resumption is not yet implemented.

## Deployment

Import this GitHub repository in Vercel, select the root directory (`./`), and use the Next.js framework preset. No credentials are required for the public tool demo. Add the protected AI configuration only if you want live model inference. `npm run build` builds the production app.

## Verification

```bash
npm test
npm run build
```

Verified locally: six automated tests including DAG validation, failure propagation, safe arithmetic and real search HTTP contract; production Next.js build; local API smoke tests for 42 × 17 = 714 and public-source retrieval. AI provider and Supabase integration require credentials and have not been tested against a live account.

## Repository layout

```text
app/                  Next.js UI and HTTP streaming routes
lib/                  Coordinator, execution, tools and persistence
tests/                Automated Node tests
supabase/             Optional private-storage schema
docs/images/          Screenshots of Orbit
legacy-python/        Archived v1 FastAPI / Redis / Streamlit source
```

Built by Md Sahimuzzaman. See previous commits for the original implementation and its design notes.
