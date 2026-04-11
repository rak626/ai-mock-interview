# 🚀 AI Mock Interview

> AI-powered mock interview platform for SDE/DSA preparation. Practice with real-time AI interviewers, code in-browser, and get hired at top tech companies.

[![Next.js](https://img.shields.io/badge/Built%20with-Next.js%2014-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://typescriptlang.org)
[![Bun](https://img.shields.io/badge/Runtime-Bun-yellow)](https://bun.sh)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

## ✨ Features

- 🎯 **AI-Generated Questions** - Tailored DSA questions based on company, role, and round
- 💬 **Real-Time AI Interviewer** - Chat with an AI that acts as a professional SDE interviewer
- ⏱️ **Timed Sessions** - Role-based interview durations (30-45 minutes)
- 🖥️ **Split-Screen Interface** - Chat on the left, code editor on the right
- 🔄 **Multi-AI Provider** - Switch between Groq, Google Gemini, Anthropic, OpenAI, or Ollama
- 📊 **Dashboard** - Track your interview history and progress
- ✉️ **Email Verification** - Secure signup with Resend email verification
- 🔐 **Multiple Auth Providers** - Sign in with Google, GitHub, Discord, or email/password
- 🐳 **Docker Ready** - Easy deployment with Docker

## 📸 Preview

```
┌─────────────────────────────────────────────────────────────────────────┐
│  Interview: Google - Senior SDE - Round 3      ⏱️ 25:00       │
├─────────────────────────────────┬─────────────────────────────────┤
│                                 │                                 │
│  Q: First Missing Positive      │  def firstMissingPositive(nums):│
│  ▾ Question 1 of 2              │      # Your code here           │
│                                 │      pass                       │
│  ┌─ AI Interviewer ──────────┐  │                                 │
│  │ Hello! I'm your AI...      │  │                                 │
│  │ Explain your approach... │  │                                 │  │
│  └──────────────────────────┘  │                                 │
│                                 │  ┌──────────────────────────────┐│
│  ┌─ You ──────────────────┐    │  │ Output:                      ││
│  │ I'll use a hash set... │    │  │ [Test case results]            ││
│  └────────────────────┬───┘    │  └──────────────────────────────┘│
│                      └─────────┼──────────────────────────────────┤
│  Type your message...  [Send]  │     [Python ▼]  [Run Code]         │
└─────────────────────────────────┴─────────────────────────────────┘
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Runtime | [Bun](https://bun.sh) |
| Frontend | [Next.js 14](https://nextjs.org) (App Router) |
| Language | [TypeScript](https://typescriptlang.org) |
| API | [tRPC](https://trpc.io) |
| Database | [PostgreSQL](https://postgresql.org) (Supabase) |
| ORM | [Drizzle ORM](https://orm.drizzle.team) |
| Auth | [NextAuth.js 5](https://next-auth.js.org) |
| AI | Multi-provider (Groq, Google, Anthropic, OpenAI, Ollama) |
| Code Execution | [Judge0](https://judge0.com) |
| Styling | [Tailwind CSS](https://tailwindcss.com) |
| Email | [Resend](https://resend.com) |

## 🚦 Quick Start

### Prerequisites

- [Bun](https://bun.sh) (v1.0+)
- [Node.js](https://nodejs.org/) (v18+)
- [PostgreSQL](https://postgresql.org/) database (Supabase recommended)
- At least one AI provider API key

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/ai-mock-interview.git
cd ai-mock-interview
bun install
```

### 2. Configure Environment

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# === Required ===

# Generate a secure secret: https://generate-secret.vercel.app/32
AUTH_SECRET="your-generated-secret-here"

# Database URL (Supabase PostgreSQL)
DATABASE_URL="postgresql://user:password@host:port/database"

# AI Provider (groq, google, anthropic, openai, ollama)
AI_PROVIDER="groq"

# AI API Key (based on your provider)
GROQ_API_KEY="gsk_your_groq_api_key"
# Or: GOOGLE_API_KEY="your-google-key"
# Or: ANTHROPIC_API_KEY="your-anthropic-key"
# Or: OPENAI_API_KEY="your-openai-key"

# === Optional ===

# Email (Resend) - required for email verification
RESEND_API_KEY="re_your_resend_api_key"
FROM_EMAIL="noreply@yourdomain.com"

# Social Auth (optional)
AUTH_GOOGLE_ID=""
AUTH_GOOGLE_SECRET=""
AUTH_GITHUB_ID=""
AUTH_GITHUB_SECRET=""
AUTH_DISCORD_ID=""
AUTH_DISCORD_SECRET=""

# Code Execution (optional - for running user code)
JUDGE0_API_KEY=""
```

### 3. Push Database Schema

```bash
bun run db:push
```

### 4. Start Development Server

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Create Admin User

Since there's no admin UI yet, create your first admin manually:

1. Sign up with email/password at `/sign-up`
2. In your PostgreSQL database, update the user role:

```sql
UPDATE ai_mock_interview_users SET role = 'admin' WHERE email = 'your@email.com';
```

## ⚙️ AI Provider Configuration

| Provider | Environment Variable | Model | Pricing |
|----------|---------------------|-------|---------|
| **Groq** (default) | `GROQ_API_KEY` | llama-3.3-70b-versatile | Free tier available |
| Google Gemini | `GOOGLE_API_KEY` | gemini-2.0-flash | Pay-per-token |
| Anthropic | `ANTHROPIC_API_KEY` | claude-3.5-sonnet | Pay-per-token |
| OpenAI | `OPENAI_API_KEY` | gpt-4o | Pay-per-token |
| Ollama | `OLLAMA_API_KEY` | qwen2.5:7b-cloud | $20/month |

### Switching Providers

Simply change `AI_PROVIDER` in your `.env`:

```env
AI_PROVIDER="groq"      # Free tier, fast
AI_PROVIDER="google"    # Gemini 2.0 Flash
AI_PROVIDER="anthropic" # Claude
AI_PROVIDER="openai"     # GPT-4o
AI_PROVIDER="ollama"     # Local Ollama
```

## 📁 Project Structure

```
src/
├── app/                          # Next.js App Router pages
│   ├── api/
│   │   ├── auth/[...nextauth]/   # NextAuth.js endpoints
│   │   └── trpc/[trpc]/        # tRPC API handler
│   ├── dashboard/               # User dashboard
│   ├── interview/
│   │   ├── create/              # Create new interview
│   │   └── [id]/               # Interview session
│   ├── admin/                   # Admin panel
│   ├── profile/                  # User profile
│   └── page.tsx                 # Landing page
│
├── lib/                         # Shared libraries
│   ├── ai/
│   │   ├── factory.ts          # AI provider factory
│   │   └── providers/           # AI provider implementations
│   │     ├── groq.ts
│   │     ├── google.ts
│   │     ├── anthropic.ts
│   │     ├── openai.ts
│   │     └── ollama.ts
│   └── email.ts                 # Resend email service
│
├── server/                      # Backend code
│   ├── api/
│   │   ├── routers/            # tRPC routers
│   │   │   ├── ai.ts          # AI endpoints
│   │   │   ├── interview.ts   # Interview CRUD
│   │   │   └── question.ts   # Question management
│   │   └── trpc.ts            # tRPC configuration
│   ├── auth/                   # NextAuth.js config
│   └── db/                     # Drizzle schema & client
│
└── trpc/                       # tRPC React hooks
```

## 📝 Available Scripts

```bash
# Development
bun run dev          # Start dev server (with Turbopack)
bun run build        # Build for production
bun run start        # Start production server

# Database
bun run db:push      # Push schema to database
bun run db:generate # Generate Drizzle types
bun run db:studio  # Open Drizzle Studio

# Linting
bun run typecheck    # TypeScript check
bun run lint        # ESLint
```

## 🔧 Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `AUTH_SECRET` | Yes | Secret for NextAuth.js (generate at https://generate-secret.vercel.app) |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `AI_PROVIDER` | Yes | AI provider: `groq`, `google`, `anthropic`, `openai`, `ollama` |
| `GROQ_API_KEY` | If using Groq | Get from [console.groq.com](https://console.groq.com) |
| `GOOGLE_API_KEY` | If using Google | Get from [aistudio.google.com](https://aistudio.google.com) |
| `ANTHROPIC_API_KEY` | If using Anthropic | Get from [console.anthropic.com](https://console.anthropic.com) |
| `OPENAI_API_KEY` | If using OpenAI | Get from [platform.openai.com](https://platform.openai.com) |
| `OLLAMA_API_KEY` | If using Ollama | Get from [ollama.com](https://ollama.com) |
| `RESEND_API_KEY` | No | Email verification (get from [resend.com](https://resend.com)) |
| `FROM_EMAIL` | No | Sender email address |
| `JUDGE0_API_KEY` | No | Code execution (get from [judge0.com](https://judge0.com)) |
| `AUTH_GOOGLE_ID` | No | Google OAuth app client ID |
| `AUTH_GOOGLE_SECRET` | No | Google OAuth app client secret |
| `AUTH_GITHUB_ID` | No | GitHub OAuth app client ID |
| `AUTH_GITHUB_SECRET` | No | GitHub OAuth app client secret |
| `CREDENTIALS_PASSWORD` | No | Password for email/password auth |

## 🐳 Deploy with Docker

### 1. Build the image

```bash
docker build -t ai-mock-interview .
```

### 2. Run the container

```bash
docker run -p 3000:3000 \
  --env-file .env \
  ai-mock-interview
```

Or use Docker Compose:

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file:
      - .env
```

## 🚀 Deploy to Vercel

1. Fork this repository
2. Import to Vercel
3. Configure environment variables in Vercel dashboard
4. Deploy!

```bash
vercel deploy --prod
```

## 🤝 Contributing

Contributions are welcome! Please read our [contributing guidelines](CONTRIBUTING.md) first.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org) - The React framework
- [tRPC](https://trpc.io) - Type-safe APIs
- [Drizzle ORM](https://orm.drizzle.team) - The database ORM
- [Tailwind CSS](https://tailwindcss.com) - The styling
- [Groq](https://groq.com) - Free AI inference
- All our contributors and users

---

<p align="center">
  Made with ❤️ for software engineers
</p>