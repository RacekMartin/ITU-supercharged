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

Prisma 7 reads the connection URL from `backend/prisma7.config.ts`. The repository already contains the initial migration, so do **not** create another migration named `init` after cloning the project. Generate the client and apply all existing migrations to your local database:

```bash
cd backend
npx prisma generate
npx prisma migrate dev
```

Seed the database with a demo user and starter data:

```bash
npm run seed
```

The demo login is `example@email.com` with password `123`. This is a local development account; do not use these credentials in production. Running the seed again updates the starter records without duplicating them.

Only create a new migration when you change `backend/prisma/schema.prisma`. Use a descriptive name that explains the change:

```bash
npx prisma migrate dev --name add-task-priority
```

The migration is created in `backend/prisma/migrations/` and must be committed together with the schema change. Other developers should run `npx prisma migrate dev` to apply it.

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

The frontend is served by Vite (typically at `http://localhost:5173`). The backend start script expects `backend/src/server.ts`.