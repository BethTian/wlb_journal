# WLB Journal

A starter web app for a PhD-centered planning and reflection platform. The project is set up with `Next.js`, `TypeScript`, `Tailwind CSS v4`, `SQLite`, `Prisma`, and a simple custom auth foundation.

## Stack

- `Next.js` App Router
- `React`
- `TypeScript`
- `Tailwind CSS v4`
- `SQLite`
- `Prisma ORM`
- `bcryptjs`
- `ESLint`

## Project structure

```text
src/
  app/
  components/
  data/
  lib/
  types/
prisma/
.vscode/
```

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Copy the example environment file:

```bash
cp .env.example .env
```

3. The default `.env` already uses a local SQLite database file:

```env
DATABASE_URL="file:./prisma/dev.db"
```

4. Generate the Prisma client:

```bash
npx prisma generate
```

5. Create the local database and run the first migration:

```bash
npx prisma migrate dev --name init
```

6. Start the dev server:

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Auth foundation

The current auth plan uses:

- your own `User` table
- hashed passwords
- a `Session` table for cookie-backed login state

This is a good first step for local `email + password`, and later you can still replace the auth layer without changing app ownership logic based on `userId`.

## Useful commands

```bash
npm run dev
npm run lint
npx prisma studio
npx prisma migrate dev
```
