# Growventra AI — AI Sales Development Agent (AI SDR SaaS)

An AI agent platform that replaces repetitive sales development work: it finds leads, researches companies, writes personalized cold emails, builds follow-up sequences, and manages your outreach pipeline.

Built with Next.js 15 (App Router) · TypeScript · Tailwind · shadcn-style UI · Framer Motion · MongoDB/Mongoose · NextAuth v5 · Anthropic Claude · Gmail/Calendar OAuth.

## Quick start

```bash
npm install
cp .env.example .env      # fill in values (see below)
npm run dev               # http://localhost:3000
```

Requirements:
- **MongoDB** running locally (`mongodb://localhost:27017/ai-sdr`) or a MongoDB Atlas URI
- **An AI backend** (one of):
  - *Claude.ai subscription (no API key)* — the default. Requires Claude Pro/Max. Install Claude Code and log in once, then the app shells out to it in headless mode:
    ```bash
    npm install -g @anthropic-ai/claude-code
    claude    # log in with your claude.ai account, then exit
    ```
  - *Claude API* — set `ANTHROPIC_API_KEY` in `.env` (usage-billed)
- **NEXTAUTH_SECRET** — `openssl rand -base64 32`
- **GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET** *(optional)* — required only for Gmail sending, inbox sync, and calendar. Create OAuth credentials at console.cloud.google.com with redirect URI `http://localhost:3000/api/integrations/google/callback` and enable the Gmail + Calendar APIs.

## Architecture

```
src/
├── app/
│   ├── page.tsx                    # Landing page (dark, glassmorphism, animated)
│   ├── (auth)/                     # login / signup / forgot-password
│   ├── (app)/                      # Authenticated app (sidebar layout)
│   │   ├── dashboard/              # Stat cards + pipeline + usage
│   │   ├── leads/  leads/[id]/     # Lead cards, filters, CSV export, detail + research
│   │   ├── research/               # Lead Finder Agent (ICP → strategy → scored leads)
│   │   ├── emails/                 # Email Generator (3 tones) + follow-up sequences
│   │   ├── campaigns/              # Campaign manager with status tracking
│   │   ├── inbox/                  # Gmail reply sync → pipeline updates
│   │   ├── analytics/              # Recharts dashboards
│   │   └── settings/               # Account, Gmail connect, plans, AI history
│   └── api/                        # REST API routes (auth, leads, agents, campaigns,
│                                   #  emails, inbox, analytics, usage, integrations)
├── lib/
│   ├── ai/
│   │   ├── client.ts               # Claude client with retry
│   │   ├── base-agent.ts           # BaseAgent: zod I/O validation, JSON repair retry,
│   │   │                           #  error handling, AgentHistory persistence
│   │   ├── memory.ts               # Long-term memory (recall past runs per workspace)
│   │   └── agents/                 # LeadResearch · CompanyAnalysis · EmailWriter ·
│   │                               #  FollowUp · LeadScoring
│   ├── auth.ts                     # NextAuth v5 (credentials + JWT)
│   ├── db.ts                       # Cached mongoose connection
│   ├── plans.ts                    # Subscription plans + usage limits
│   ├── api-helpers.ts              # Error wrapper + usage metering (402 on overage)
│   ├── validations.ts              # Zod schemas shared by client & server
│   └── integrations/google.ts      # Gmail send/read + Calendar events (OAuth)
├── models/                         # User · Workspace · Lead · Campaign · Email · AgentHistory
├── components/                     # ui/ (shadcn-style) · shared/ · layout/ · landing/ · auth/
└── middleware.ts                   # Route protection
```

### Multi-agent design

Each agent extends `BaseAgent` and declares a **system prompt**, **zod input schema**, and **zod output schema**. The base class handles validation, one automatic JSON-repair retry, token/latency accounting, and writes every run to `AgentHistory` (audit log + long-term memory).

Prompt chaining example (`/api/agents/company-research`): homepage fetch → `CompanyAnalysisAgent` (intelligence report) → `LeadScoringAgent` (re-scores the lead using fresh research).

### Honest-data note

Without a live data provider, `LeadResearchAgent` produces AI-suggested candidate companies and **placeholder** contact emails (marked unverified in the UI, and blocked from sending until a real address is set). Wire a provider like Apollo/Clearbit into `/api/agents/lead-finder` for verified contacts.

## Plans & usage limits

Free / Starter ($49) / Growth ($149) / Scale ($399) — enforced server-side per user per month in `api-helpers.ts` (`checkAndTrackUsage`). Stripe checkout is stubbed in Settings, ready to wire.

## Scripts

- `npm run dev` — dev server
- `npm run build` / `npm start` — production
- `npm run typecheck` — strict TS check
