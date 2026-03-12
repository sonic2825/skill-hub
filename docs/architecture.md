# Architecture Notes

- `apps/api` owns persistence, upload validation, RBAC, audit logging, and S3 storage.
- `apps/web` consumes the REST API and keeps auth mocked so real OIDC can replace it later.
- `packages/shared` contains shared enums and lightweight interfaces.
- Search is behind a `SearchService` abstraction so PostgreSQL FTS can later be replaced or augmented with vector search.

## Future Extensions

- OIDC / SSO integration
- Async antivirus scanning pipeline
- Semantic embeddings and hybrid search
- Background jobs with Redis queue
