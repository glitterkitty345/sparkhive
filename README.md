# Sparkhive

Sparkhive is a community platform for sharing and exploring early-stage ideas. Members post ideas, vote, bookmark, and get AI-assisted analysis of their ideas. Partners post open questions to a **Questions Fund**, and members submit solutions (hypotheses) that the community votes on. Admins moderate users, ideas, and questions and control what the homepage features.

## Repository layout

| Folder                   | What it is                                                       |
| ------------------------ | ---------------------------------------------------------------- |
| [`backend/`](backend)    | REST API: Node.js, Express, MongoDB, Redis, JWT, Swagger docs    |
| [`frontend/`](frontend)  | Web app: Next.js (App Router), React 19, TypeScript, Tailwind CSS |

## Running locally

Requirements: Node.js 20+, MongoDB, Redis.

```bash
# 1. API (http://localhost:4000, docs at /api-docs)
cd backend
npm install
cp .env.example .env      # fill in Mongo URI, JWT/session secrets, etc.
npm run dev

# 2. Web app (http://localhost:3000)
cd ../frontend
npm install
cp .env.example .env.local
npm run dev
```

## Features

- Email-verified sign-up, JWT login, role-based access (user / partner / admin)
- Ideas: create, edit, discover, filter, upvote, bookmark, AI analysis
- Questions Fund: partners post questions; members submit and vote on solutions
- Admin dashboard: user approval, idea and question moderation, homepage spotlight settings
- Platform stats, image uploads to S3-compatible storage, rate limiting, Swagger API docs
