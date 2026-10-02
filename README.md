# ITU Project 2026

## Prerequisites

- Node.js 22.12 or newer and npm
- PostgreSQL running locally or a reachable PostgreSQL database

## Clone and install

```bash
git clone <repository-url>
cd ITU-project-2026
```

Install each app separately:

```bash
cd frontend
npm ci
cd ../backend
npm ci
```

## Configure PostgreSQL

Create a PostgreSQL database, then create `backend/.env` with its connection URL:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/itu_project?schema=public"
```

Replace `USER` and `PASSWORD` with your PostgreSQL credentials. Keep `.env` local; it is ignored by Git.

Prisma 7 reads the connection URL from `backend/prisma7.config.ts`. After adding models to `backend/prisma/schema.prisma`, generate the client and create the initial migration:

```bash
cd backend
npx prisma generate
npx prisma migrate dev --name init
```

For later schema changes, use a descriptive migration name instead of `init`.

## Run locally

Start the frontend in one terminal:

```bash
cd frontend
npm run dev
```

Start the backend in another terminal:

```bash
cd backend
npm run dev
```

The frontend is served by Vite (typically at `http://localhost:5173`). The backend start script expects `backend/src/index.ts`; that file and the initial Prisma models have not been added yet, so the backend and migrations will work after those are implemented.