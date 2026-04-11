# AI Mock Interview Platform - Development Guide

## Tech Stack

| Layer | Technology |
|-------|------------|
| Runtime | Bun |
| Frontend | Next.js 14 (App Router) + TypeScript |
| API | tRPC |
| ORM | Drizzle |
| Database | PostgreSQL (Supabase) |
| Auth | NextAuth.js 5 (Auth.js) |
| AI | Multi-provider (Anthropic, OpenAI, Ollama, Google) |
| Code Execution | Judge0 API |
| UI | Tailwind CSS |

## Commands

```bash
# Development
bun run dev          # Start dev server (with Turbopack)
bun run build        # Build for production
bun run start        # Start production server

# Database
bun run db:push      # Push schema to DB
bun run db:generate  # Generate Drizzle types
bun run db:studio    # Open Drizzle Studio

# Type Checking
bun run typecheck    # Run TypeScript check
```

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/
│   │   ├── auth/[...nextauth]/  # NextAuth endpoints
│   │   └── trpc/[trpc]/         # tRPC handler
│   ├── dashboard/          # User dashboard
│   ├── interview/          # Interview flow
│   │   ├── create/         # Create interview form
│   │   └── [id]/           # Interview session
│   ├── feedback/[id]/      # Feedback page
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home page
├── lib/ai/
│   ├── factory.ts          # AI provider factory
│   ├── interview.ts       # Main AI functions
│   ├── judge0.ts          # Code execution
│   └── providers/
│       ├── types.ts       # Interfaces
│       ├── anthropic.ts   # Anthropic provider
│       ├── openai.ts      # OpenAI provider
│       ├── ollama.ts      # Ollama Cloud provider
│       └── google.ts      # Google Gemini provider
├── server/
│   ├── api/
│   │   ├── root.ts        # tRPC root router
│   │   ├── trpc.ts        # tRPC config
│   │   └── routers/       # API routers
│   │       ├── interview.ts
│   │       ├── question.ts
│   │       └── ai.ts
│   ├── auth/              # NextAuth config
│   └── db/                # Drizzle schema + client
└── trpc/                  # tRPC React hooks
```

## Database Schema

Tables with prefix `ai-mock-interview_`:
- **users** - User accounts (NextAuth)
- **accounts, sessions, verificationTokens** - Auth tables
- **interviews** - Interview sessions (company, role, round, status, timing)
- **questions** - DSA question bank (AI-generated)
- **interviewQuestions** - Questions assigned to interviews
- **messages** - Chat messages during interview
- **feedback** - Interview feedback/scores

## Environment Variables

```env
# Auth
AUTH_SECRET=
AUTH_DISCORD_ID=
AUTH_DISCORD_SECRET=
AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
CREDENTIALS_PASSWORD=

# Database
DATABASE_URL=

# AI Provider (required)
AI_PROVIDER=ollama  # Options: anthropic, openai, ollama, google

# AI Keys (one required based on AI_PROVIDER)
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
OLLAMA_API_KEY=
GOOGLE_API_KEY=

# Code Execution
JUDGE0_API_KEY=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## AI Providers

| Provider | Key Variable | Default Model | Pricing |
|----------|-------------|---------------|---------|
| **Anthropic** | `ANTHROPIC_API_KEY` | Claude 3.5 Sonnet | Pay-per-token |
| **OpenAI** | `OPENAI_API_KEY` | GPT-4o | Pay-per-token |
| **Ollama Cloud** | `OLLAMA_API_KEY` | qwen2.5:7b-cloud | $20/month |
| **Google** | `GOOGLE_API_KEY` | Gemini 2.0 Flash | Competitive |

### Switching Providers

Set `AI_PROVIDER` in `.env`:
- `AI_PROVIDER=ollama` (default)
- `AI_PROVIDER=anthropic`
- `AI_PROVIDER=openai`
- `AI_PROVIDER=google`

## API Endpoints (tRPC)

### interview
- `interview.create` - Create new interview
- `interview.getById` - Get interview by ID
- `interview.getAll` - Get user's interviews
- `interview.start` - Start interview
- `interview.end` - End interview
- `interview.incrementExitWarning` - Track exit warnings

### question
- `question.getAll` - Get all questions
- `question.getById` - Get question by ID
- `question.addToInterview` - Add question to interview
- `question.getInterviewQuestions` - Get questions for interview
- `question.updateStatus` - Update question status
- `question.seed` - Seed sample questions

### ai
- `ai.generateQuestions` - Generate AI questions for interview
- `ai.chat` - Chat with AI interviewer
- `ai.runCode` - Execute code against test cases
- `ai.generateFeedback` - Generate feedback after interview

## Key Conventions

- tRPC routers in `src/server/api/routers/`
- Drizzle schema in `src/server/db/schema.ts`
- Use `eq()`, `desc()`, `asc()` from drizzle-orm for queries
- Protected procedures require authentication
- Development: set `SKIP_ENV_VALIDATION=1` to bypass missing env vars

## Interview Flow (MVP)

1. **Create Interview** - Select company, role, round
2. **AI Generates Questions** - Uses configured AI provider to create DSA questions
3. **Schedule** - Immediate or future time
4. **Interview Session** - Full screen, code editor, chat with AI
5. **Code Execution** - Run code against test cases via Judge0
6. **Feedback** - AI-generated scores and recommendations

## Development Notes

- Build requires `SKIP_ENV_VALIDATION=1` without all env vars
- Auth uses credentials provider (configure in .env)
- AI features disabled until appropriate API key is set for chosen provider
- Code execution disabled until JUDGE0_API_KEY is set
- Default AI provider is Ollama Cloud ($20/month for Pro)