# AI Mock Interview Platform - Development Guide

This document is the engineering source of truth for this repo. It reflects the current implementation, not older docs.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Runtime | Bun |
| Framework | Next.js 15 (App Router) + React 19 + TypeScript |
| API | Next.js Route Handlers (REST-style JSON API) |
| Data Fetching | TanStack React Query + custom `fetchAPI` client |
| ORM | Drizzle ORM |
| Database | PostgreSQL (Supabase compatible) via `postgres` driver |
| Auth | NextAuth.js 5 (Auth.js beta) + Drizzle Adapter |
| AI | Multi-provider (Groq, Google, Anthropic, OpenAI, Ollama) |
| Code Execution | Judge0 (RapidAPI) |
| Email | Resend |
| UI | Tailwind CSS v4 + CodeMirror |

## Commands

```bash
# Development
bun run dev          # Start dev server with Turbopack
bun run build        # Production build
bun run start        # Start production server
bun run preview      # Build and immediately start

# Database (Drizzle)
bun run db:generate  # Generate migration files
bun run db:migrate   # Run generated migrations
bun run db:push      # Push schema directly to DB
bun run db:studio    # Open Drizzle Studio

# Type safety
bun run typecheck    # TypeScript noEmit check
```

## Current Architecture

```
src/
├── app/                             # App Router pages + API route handlers
│   ├── api/
│   │   ├── ai/                      # AI generate/chat/run/warmup endpoints
│   │   ├── auth/                    # register/verify/profile/users + nextauth
│   │   ├── interview/               # interview CRUD + start/end/exit-warning
│   │   └── question/                # question catalog + interview mappings
│   ├── dashboard/                   # user dashboard
│   ├── interview/create/            # create interview form
│   ├── interview/[id]/              # live interview session UI
│   ├── admin/                       # admin users panel
│   ├── profile/                     # user profile
│   ├── signin/ sign-up/ verify-email/
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── interview/                   # chat/code editor/session UI parts
│   └── ui/                          # shared UI primitives
├── hooks/                           # interview/session/query/fullscreen/timer hooks
├── lib/
│   ├── ai/                          # provider factory + prompts + Judge0 wrapper
│   │   └── providers/               # groq/google/anthropic/openai/ollama
│   ├── api/                         # typed API client wrappers (frontend)
│   ├── validators/                  # zod schemas for request validation
│   ├── api-helpers.ts               # session/auth + JSON response helpers
│   └── email.ts                     # verification/welcome email via Resend
├── server/
│   ├── auth/                        # NextAuth config + handlers
│   └── db/                          # Drizzle schema and DB client
└── types/                           # shared domain/API types
```

## Environment Variables

Environment schema is defined in `src/env.js`.

```env
# Required
AUTH_SECRET=
DATABASE_URL=

# AI provider selector (default: groq)
AI_PROVIDER=groq  # anthropic | openai | ollama | google | groq

# Provider keys (set based on AI_PROVIDER)
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
OLLAMA_API_KEY=
GOOGLE_API_KEY=
GROQ_API_KEY=

# Optional auth/social
AUTH_DISCORD_ID=
AUTH_DISCORD_SECRET=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=

# Optional services
JUDGE0_API_KEY=
RESEND_API_KEY=
FROM_EMAIL=onboarding@resend.dev

# Client
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

`SKIP_ENV_VALIDATION=1` is supported for local/dev build flows when secrets are intentionally absent.

## Database Model

Primary Drizzle schema: `src/server/db/schema.ts`  
Current table prefix in code: `ai_mock_interview_`

Core tables:
- `user`, `account`, `session`, `verification_token` (Auth)
- `interview` (company, role, round, status, timing)
- `question` (question bank + metadata/test cases/starter code)
- `interview_question` (question assignment and per-question progress)
- `message` (chat transcript)
- `feedback` (scoring and feedback payloads, with status/retry fields)

## API Contract and Helpers

All route handlers use a common JSON envelope:
- Success: `{ success: true, data: ... }`
- Error: `{ success: false, error: "..." }`

Helpers live in `src/lib/api-helpers.ts`:
- `getSession()` / `requireSession()`
- `jsonSuccess()` / `jsonError()`
- `validateRequest()` (zod-based request validation)

## REST Endpoints (Current)

### AI
- `POST /api/ai/generate` - Generate interview questions using configured provider and save to `question`
- `POST /api/ai/chat` - Continue interviewer conversation and persist chat messages
- `POST /api/ai/run` - Execute submitted code against test cases via Judge0
- `POST /api/ai/warmup` - Warmup path (currently implemented for Ollama only)

### Interview
- `GET /api/interview` - List current user interviews
- `POST /api/interview` - Create interview (`scheduled` status, defaults to now + 10s if no schedule)
- `GET /api/interview/[id]` - Fetch interview by ID (owner-only)
- `DELETE /api/interview/[id]` - Delete interview + related rows (owner-only)
- `POST /api/interview/[id]/start` - Set `in_progress`, stamp `started_at`
- `POST /api/interview/[id]/end` - Set `completed`, stamp `ended_at`, compute `duration`
- `POST /api/interview/[id]/exit-warning` - Increment `exit_warning_count`

### Question
- `GET /api/question` - List all questions
- `GET /api/question/[id]` - Fetch question by ID
- `GET /api/question/interview?interview_id=...` - Get mapped interview questions with joins
- `POST /api/question/add` - Attach question to interview with order
- `PATCH /api/question/[id]/status` - Update interview question status/code/result
- `POST /api/question/seed` - Seed sample questions

### Auth and Users
- `POST /api/auth/register` - Email/password signup + verification token + verification email
- `POST /api/auth/verify` - Verify token + mark email verified + send welcome email
- `GET /api/auth/profile` - Get current user profile
- `GET /api/auth/users` - Admin/super-admin only user listing
- `PATCH /api/auth/users` - Admin/super-admin role update (cannot self-demote)
- `DELETE /api/auth/users?userId=...` - Super-admin only delete
- `GET/POST /api/auth/[...nextauth]` - NextAuth handler

## Auth Model

- Active sign-in provider in `src/server/auth/config.ts`: Credentials (email/password with bcrypt)
- Session strategy: JWT
- Session payload includes `user.id` and `user.role`
- Role values used across app: `candidate`, `admin`, `super_admin`
- App sign-in page: `/signin`

## AI Provider Notes

Provider factory: `src/lib/ai/factory.ts`  
Current provider options: `anthropic`, `openai`, `ollama`, `google`, `groq`

Default models in provider files:
- Anthropic: `claude-3-5-sonnet-20241022`
- OpenAI: `gpt-4o`
- Google: `gemini-2.0-flash` (OpenAI-compatible endpoint)
- Groq: `openai/gpt-oss-120b` (OpenAI-compatible endpoint)
- Ollama: `qwen3.5:4b`

## Interview Flow (As Implemented)

1. User creates interview on `/interview/create`.
2. Session page `/interview/[id]` loads interview and mapped questions.
3. When interview is `in_progress` and question list is empty, frontend triggers AI generation and attaches generated questions.
4. Chat messages are exchanged through `/api/ai/chat` and saved in `message`.
5. Code execution uses `/api/ai/run` (Judge0).
6. Ending interview updates status/timing via `/api/interview/[id]/end`.

## Development Conventions

- Use `~/` path alias for app imports (`tsconfig.json`).
- Keep request validation with zod schemas in `src/lib/validators/*`.
- Use `requireSession()` in protected routes and role checks for admin APIs.
- Prefer `db.query.*` for reads and Drizzle `update/insert/delete` with `eq/asc/desc`.
- Keep API responses wrapped with `jsonSuccess/jsonError` for frontend consistency.
- Frontend data access should go through `src/lib/api/endpoints/*` and React Query hooks in `src/hooks`.

## Known Gaps / Gotchas

- This repo currently uses route handlers, not tRPC. Any tRPC references in older docs are stale.
- `aiApi.generateFeedback()` points to `/api/ai/feedback`, but that route is not currently implemented.
- Existing migration files and `drizzle.config.ts` table filter use older prefix styles (`ai-mock-interview` / `aimock-interview_*`), while current schema code uses `ai_mock_interview_*`.
