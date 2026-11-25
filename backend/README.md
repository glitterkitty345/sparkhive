# Sparkhive Backend

REST API for **Sparkhive**, a community platform for sharing, voting on, and exploring early-stage ideas, plus a questions fund where partners post open questions and members submit solutions.

## Stack

Node.js (ESM) · Express · MongoDB (Mongoose) · Redis-backed sessions · JWT auth · Argon2 · Swagger UI · S3-compatible uploads · OpenAI (idea analysis)

## Getting started

Requirements: Node.js 20+, MongoDB, Redis.

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev            # http://localhost:4000
```

API docs are at `http://localhost:4000/api-docs` when `SWAGGER_ENABLED=true`.

## Project layout

```
bin/www        server entry point
app.js         Express app setup
config/        routes, constants, logging
controller/    route handlers + Swagger annotations
managers/      business logic
middlewares/   auth, sessions, rate limiting, Swagger
models/        Mongoose schemas
utils/         Mongo/Redis clients, S3 upload, helpers
```

## Main routes

| Prefix            | Purpose                                  |
| ----------------- | ---------------------------------------- |
| `/auth`           | Login                                    |
| `/user`           | Registration, email verification, profile|
| `/ideas`          | Ideas, votes, bookmarks                  |
| `/questions-fund` | Questions and solutions                  |
| `/stats`          | Platform statistics                      |
| `/upload`         | Image upload                             |
| `/admin`          | Admin-only management                    |

## Production

`ecosystem.config.cjs` runs the app under PM2: `pm2 start ecosystem.config.cjs --env production`.
