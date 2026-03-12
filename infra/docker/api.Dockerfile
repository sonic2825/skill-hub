FROM node:22-alpine

WORKDIR /workspace

RUN corepack enable

CMD ["sh", "-c", "pnpm install && pnpm --filter api prisma generate && pnpm --filter api start:dev"]
