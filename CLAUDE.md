# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LTI (Talent Tracking System) — a full-stack application with a React/TypeScript frontend and an Express/TypeScript backend using Prisma ORM with PostgreSQL.

## Commands

### Database
```bash
docker-compose up -d          # Start PostgreSQL (port 5432)
docker-compose down            # Stop PostgreSQL
```

### Backend (from `backend/`)
```bash
npm install                    # Install dependencies
npm run dev                    # Dev server with hot reload (port 3010)
npm run build                  # Compile TypeScript to dist/
npm run start                  # Run compiled output
npm test                       # Run Jest tests
npx prisma generate            # Regenerate Prisma client after schema changes
npx prisma migrate dev         # Apply migrations
```

### Frontend (from `frontend/`)
```bash
npm install                    # Install dependencies
npm start                      # Dev server (port 3000)
npm run build                  # Production build
npm test                       # Run Jest tests (uses jest.config.js, not react-scripts)
```

### Running a single test
```bash
# Backend
cd backend && npx jest --testPathPattern="app.test"

# Frontend
cd frontend && npx jest --testPathPattern="App.test"
```

## Architecture

- **Backend**: Express app in `backend/src/index.ts` — single entry point that creates the Express app, configures Prisma, and starts the server. Exports `app` (for test imports) and `prisma` as default export.
- **Frontend**: Create React App in `frontend/src/` — standard CRA structure with `App.tsx` as root component.
- **Database**: PostgreSQL via Docker Compose. Prisma schema in `backend/prisma/schema.prisma`. Connection string assembled from env vars in `backend/.env`.
- **Testing**: Both sides use Jest with ts-jest transform. Backend tests use supertest against the exported `app`. Frontend tests use @testing-library/react. Test files live in `src/tests/` directories.

## Code Style

- Backend uses ESLint with Prettier plugin. Prettier config: single quotes, trailing commas.
- Both projects target ES5 with strict TypeScript.
