# Sparkhive Frontend

Web app for **Sparkhive**, a community platform for sharing, voting on, and exploring early-stage ideas. It includes idea discovery, bookmarks, AI-assisted idea analysis, a questions fund for partner-posted questions, and an admin dashboard.

## Stack

Next.js (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Axios

## Getting started

Requires the Sparkhive backend running (default `http://localhost:4000`).

```bash
npm install
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL if the API isn't on localhost:4000
npm run dev                  # http://localhost:3000
```

## Scripts

- `npm run dev`: start the dev server
- `npm run build`: production build
- `npm start`: serve the production build
- `npm run lint`: run ESLint
