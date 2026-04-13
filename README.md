# AI Mock Interview

AI-powered mock interview platform for SDE/DSA preparation. Practice with real-time AI interviewers, code in-browser, and get hired at top tech companies.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Runtime | Bun |
| Framework | Next.js 15 (App Router) + React 19 + TypeScript |
| Language | TypeScript 5 |
| API | Next.js Route Handlers (REST-style JSON) |
| Data Fetching | TanStack React Query + `fetchAPI` client |
| ORM | Drizzle ORM |
| Database | PostgreSQL via `postgres` driver |
| Auth | NextAuth.js 5 (Auth.js beta) + Drizzle Adapter |
| AI | Multi-provider (Groq, Google, Anthropic, OpenAI, Ollama) |
| Code Execution | Judge0 (RapidAPI) |
| Styling | Tailwind CSS v4 + CodeMirror |
| Email | Resend |

## Features

- **AI-Generated Questions** - DSA questions tailored by company, role, and round
- **Real-Time AI Interviewer** - Chat with an AI that acts as a professional SDE interviewer
- **Timed Sessions** - Role-based interview durations (30-45 minutes)
- **Split-Screen Interface** - Chat on the left, code editor on the right
- **Multi-AI Provider** - Switch between Groq, Google Gemini, Anthropic, OpenAI, or Ollama
- **In-Browser Code Execution** - Run code against test cases via Judge0
- **Dashboard** - Track your interview history and progress
- **Email Verification** - Secure signup with Resend email verification
- **Multiple Auth Providers** - Sign in with Google, GitHub, Discord, or email/password

## Quick Start

### Prerequisites

- [Bun](https://bun.sh) (v1.0+)
- [PostgreSQL](https://postgresql.org/) database (Supabase recommended)
- At least one AI provider API key

### 1. Clone & Install

```bash
git clone https://github.com/rak626/ai-mock-interview.git
cd ai-mock-interview
bun install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Required
AUTH_SECRET="your-generated-secret"
DATABASE_URL="postgresql://user:password@host:port/database"

# AI provider (default: groq)
AI_PROVIDER="groq"

# AI API key (based on provider)
GROQ_API_KEY=""
# GOOGLE_API_KEY=""
# ANTHROPIC_API_KEY=""
# OPENAI_API_KEY=""
# OLLAMA_API_KEY=""

# Optional
RESEND_API_KEY=""
FROM_EMAIL="onboarding@resend.dev"
JUDGE0_API_KEY=""

# Social auth
AUTH_GOOGLE_ID=""
AUTH_GOOGLE_SECRET=""
AUTH_GITHUB_ID=""
AUTH_GITHUB_SECRET=""
AUTH_DISCORD_ID=""
AUTH_DISCORD_SECRET=""

# Client
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Push Database Schema

```bash
bun run db:push
```

### 4. Start Development Server

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Seed Sample Questions

After signing up, call `POST /api/question/seed` to populate the question bank.

### 6. Create Admin User

1. Sign up at `/sign-up`
2. In your PostgreSQL database:

```sql
UPDATE ami_users SET role = 'admin' WHERE email = 'your@email.com';
```

## AI Providers

Switch providers by setting `AI_PROVIDER` in `.env`:

| Provider | Env Variable | Default Model |
|----------|-------------|---------------|
| Groq | `GROQ_API_KEY` | `openai/gpt-oss-120b` |
| Google Gemini | `GOOGLE_API_KEY` | `gemini-2.0-flash` |
| Anthropic | `ANTHROPIC_API_KEY` | `claude-3-5-sonnet-20241022` |
| OpenAI | `OPENAI_API_KEY` | `gpt-4o` |
| Ollama | `OLLAMA_API_KEY` | `qwen3.5:4b` |

## Project Structure

```
src/
├── app/                           # App Router pages + route handlers
│   ├── api/
│   │   ├── ai/                    # generate / chat / run / warmup
│   │   ├── auth/                  # register / verify / profile / users / [...nextauth]
│   │   ├── interview/             # CRUD + start / end / exit-warning
│   │   └── question/              # catalog + interview mappings + seed
│   ├── admin/                     # admin users panel
│   ├── dashboard/                 # user dashboard
│   ├── interview/
│   │   ├── create/                # create interview form
│   │   └── [id]/                  # live interview session
│   ├── profile/
│   ├── signin/
│   ├── sign-up/
│   └── verify-email/
├── components/
│   ├── interview/                 # ChatPanel / CodeEditor / InterviewHeader / Timer / ...
│   └── ui/                       # Button / Input / Select / Modal / Card / Badge / ...
├── hooks/                        # useTimer / useChat / useInterview / useInterviewSession / ...
├── lib/
│   ├── ai/
│   │   ├── factory.ts            # provider factory
│   │   ├── interview.ts           # high-level AI functions
│   │   ├── judge0.ts              # Judge0 wrapper
│   │   ├── logger.ts
│   │   ├── prompts/              # prompt registry + per-provider prompts
│   │   └── providers/            # groq / google / anthropic / openai / ollama
│   ├── api/
│   │   ├── client.ts             # fetchAPI + helpers
│   │   ├── query-client.tsx      # React Query setup
│   │   ├── query-keys.ts
│   │   └── endpoints/            # typed API client wrappers
│   ├── validators/              # zod schemas for request validation
│   ├── api-helpers.ts           # session/auth + jsonSuccess/jsonError helpers
│   └── email.ts                 # Resend email service
├── server/
│   ├── auth/                     # NextAuth config + handlers
│   └── db/                      # Drizzle schema + DB client
└── types/                       # shared domain types
```

## Available Scripts

```bash
bun run dev          # Start dev server with Turbopack
bun run build        # Production build
bun run start        # Start production server
bun run preview      # Build and immediately start
bun run db:generate  # Generate Drizzle migrations
bun run db:migrate   # Run migrations
bun run db:push      # Push schema directly to DB
bun run db:studio    # Open Drizzle Studio
bun run typecheck    # TypeScript noEmit check
```

## API Endpoints

### AI
- `POST /api/ai/generate` - Generate interview questions
- `POST /api/ai/chat` - Continue interviewer conversation
- `POST /api/ai/run` - Execute code via Judge0
- `POST /api/ai/warmup` - Warm up AI provider

### Interview
- `GET /api/interview` - List user interviews
- `POST /api/interview` - Create interview
- `GET /api/interview/[id]` - Get interview by ID
- `DELETE /api/interview/[id]` - Delete interview
- `POST /api/interview/[id]/start` - Start interview
- `POST /api/interview/[id]/end` - End interview
- `POST /api/interview/[id]/exit-warning` - Record exit warning

### Question
- `GET /api/question` - List all questions
- `GET /api/question/[id]` - Get question by ID
- `GET /api/question/interview?interview_id=...` - Get interview questions
- `POST /api/question/add` - Attach question to interview
- `PATCH /api/question/[id]/status` - Update question status
- `POST /api/question/seed` - Seed sample questions

### Auth
- `POST /api/auth/register` - Email/password signup
- `POST /api/auth/verify` - Verify email
- `GET /api/auth/profile` - Get current user
- `GET /api/auth/users` - List users (admin only)
- `PATCH /api/auth/users` - Update user role (admin only)
- `DELETE /api/auth/users?userId=...` - Delete user (super_admin only)
- `GET/POST /api/auth/[...nextauth]` - NextAuth handler

## Database Schema

Table prefix: `ami_`

Core tables:
- `ami_user` - User accounts with role (`candidate`, `admin`, `super_admin`)
- `ami_interview` - Interview sessions (company, role, round, status, timing)
- `ami_question` - Question bank with test cases and starter code
- `ami_interview_question` - Question assignment per interview
- `ami_message` - Chat transcript
- `ami_feedback` - Post-interview scoring and feedback

## License

MIT
