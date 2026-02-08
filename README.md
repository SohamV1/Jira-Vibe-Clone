# Jira Vibe Clone

A self-hosted Jira-like project management platform with:
- React frontend
- TypeScript/Fastify backend
- PostgreSQL schema for orgs, projects, issues, sprints, boards, and audit logs

This foundation is designed for **unlimited users** (license-unlimited; infra-constrained).

## Stack

- Frontend: React + Vite + TypeScript (`apps/frontend`)
- Backend: Fastify + TypeScript + PostgreSQL (`apps/backend`)
- Database schema: SQL file for PostgreSQL (`db/schema.sql`)

## Project Structure

```
apps/
  backend/
  frontend/
db/
  schema.sql
```

## 1) Create database tables

Run the SQL schema against your own Postgres instance:

```bash
psql "$DATABASE_URL" -f db/schema.sql
```

## 2) Backend setup

```bash
cd apps/backend
cp .env.example .env
npm install
npm run dev
```

Backend default URL: `http://localhost:4000`

### API endpoints included
- `GET /health`
- `GET /api/orgs`
- `POST /api/orgs`
- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:projectId/issues`
- `POST /api/issues`
- `PATCH /api/issues/:issueId/move`
- `GET /api/projects/:projectId/sprints`
- `POST /api/sprints`
- `GET /api/projects/:projectId/board`

## 3) Frontend setup

```bash
cd apps/frontend
npm install
npm run dev
```

Frontend default URL: `http://localhost:5173`

Set optional env vars in frontend shell:
- `VITE_API_URL=http://localhost:4000`
- `VITE_PROJECT_ID=<uuid>`

## Scalability Notes

- Backend uses pooled Postgres connections.
- API is stateless and horizontally scalable behind a load balancer.
- Schema includes indexing for project/issue/sprint-heavy queries.
- Can evolve to CQRS/search service if throughput grows.

## Next recommended additions

- Auth (OIDC/Keycloak) + RBAC middleware
- Workflow engine and custom transitions
- Backlog + sprint planning UI
- Full text search (OpenSearch)
- Websocket live updates on board drag-and-drop
