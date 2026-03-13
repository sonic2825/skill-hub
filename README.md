# private-skill-hub

[中文说明](./README.zh-CN.md)

`private-skill-hub` is a self-hosted internal Skill Registry MVP for teams to upload, review, search, and download AI Agent Skills.

## Stack

- Next.js 15 App Router frontend in `apps/web`
- NestJS REST API in `apps/api`
- Prisma + PostgreSQL
- MinIO for bundle storage
- Redis placeholder for future jobs/cache
- Docker Compose for local development

## Monorepo Layout

```text
private-skill-hub/
  apps/
    api/
    web/
  packages/
    shared/
  infra/
    docker/
  docs/
  scripts/
```

## Quick Start

1. Copy the environment file:

```bash
cp .env.example .env
```

2. Start dependencies and app containers:

```bash
docker compose up --build
```

3. Run database migration:

```bash
pnpm install
pnpm db:generate
pnpm db:migrate
```

4. Seed demo data:

```bash
pnpm db:seed
```

5. Open the apps:

- Web: [http://localhost:3000](http://localhost:3000)
- API: [http://localhost:3001/api](http://localhost:3001/api)
- MinIO Console: [http://localhost:9001](http://localhost:9001)

## Mock Auth

The MVP uses mocked auth. The frontend login page stores a selected demo user in local storage and sends it as the `x-mock-user` header.

Seeded users:

- `viewer@example.com`
- `developer@example.com`
- `reviewer@example.com`
- `admin@example.com`

## Key Capabilities

- Skill list, filters, pagination, detail page
- ZIP bundle upload with manifest and `SKILL.md` validation
- Safe archive inspection with zip-slip checks
- Review workflow with approval and rejection
- Download tracking and audit logging
- PostgreSQL keyword search abstraction ready for vector search later

## Local Development

```bash
pnpm install
pnpm dev:api
pnpm dev:web
```

## Testing

```bash
pnpm test
```

## Security Notes

- ZIP path traversal is rejected before extraction
- Rendered markdown is sanitized before storage
- Upload size is configurable via `MAX_UPLOAD_SIZE_MB`
- RBAC is enforced in API guards

Future TODOs are marked in code for antivirus scanning, OIDC SSO, semantic embeddings, rate limiting, and background jobs.
