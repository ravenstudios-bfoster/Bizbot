# BizBot — Cloud AI Terminal for Small Business

A cloud-based AI business assistant with a Claude Code-inspired terminal UI, built for small business owners like real estate agents.

## Features

- **Terminal-style UI** — Clean, dark-themed interface inspired by Claude Code
- **Streaming responses** — Real-time AI output via Server-Sent Events
- **Real estate tools** — Listing generator, email drafter, social media posts, mortgage calculator
- **12+ templates** — Pre-built workflows for common real estate tasks
- **Slash commands** — `/listing`, `/email`, `/social`, `/calc`, `/template`, and more
- **Auth system** — Register/login or instant demo mode
- **Cloud-ready** — Docker support for easy deployment

## Quick Start

```bash
# 1. Clone and install
git clone <repo-url> && cd Bizbot
npm install

# 2. Configure
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# 3. Run
npm start
# Open http://localhost:3000
```

## Docker

```bash
cp .env.example .env   # add your API key
docker compose up -d
```

## Slash Commands

| Command | Description |
|---------|-------------|
| `/listing` | Generate a property listing |
| `/email` | Draft a professional email |
| `/social` | Create social media post |
| `/analyze` | Market analysis helper |
| `/calc` | Mortgage/ROI calculator |
| `/followup` | Lead follow-up sequence |
| `/openhouse` | Open house planning |
| `/template` | Browse all templates |
| `/clear` | Clear the terminal |
| `/help` | Show all commands |

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/demo` | Start demo session |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in |
| POST | `/api/chat/stream` | Streaming chat (SSE) |
| POST | `/api/chat/` | Standard chat |
| POST | `/api/chat/clear` | Clear conversation |
| POST | `/api/tools/mortgage` | Mortgage calculator |
| POST | `/api/tools/roi` | ROI calculator |
| GET | `/api/tools/templates` | List templates |

## Tech Stack

- **Backend**: Node.js, Express, Anthropic SDK
- **Frontend**: Vanilla JS, CSS (no framework dependencies)
- **AI**: Claude via `@anthropic-ai/sdk` with streaming
- **Deploy**: Docker / any Node.js host
