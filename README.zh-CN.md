# private-skill-hub

[English](./README.md)

`private-skill-hub` 是一个面向团队的自托管内部 Skill Registry MVP，用于上传、审核、搜索和下载 AI Agent Skills。

## 技术栈

- `apps/web` 中的 Next.js 15 App Router 前端
- `apps/api` 中的 NestJS REST API
- Prisma + PostgreSQL
- 用于存储技能包的 MinIO
- 为后续任务队列和缓存预留的 Redis
- 用于本地开发的 Docker Compose

## Monorepo 目录结构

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

## 快速开始

1. 复制环境变量文件：

```bash
cp .env.example .env
```

2. 启动依赖服务和应用容器：

```bash
docker compose up --build
```

3. 运行数据库迁移：

```bash
pnpm install
pnpm db:generate
pnpm db:migrate
```

4. 初始化演示数据：

```bash
pnpm db:seed
```

5. 打开各个应用：

- Web: [http://localhost:3000](http://localhost:3000)
- API: [http://localhost:3001/api](http://localhost:3001/api)
- MinIO Console: [http://localhost:9001](http://localhost:9001)

## 模拟认证

这个 MVP 使用模拟认证。前端登录页会把选中的演示用户保存到本地存储，并通过 `x-mock-user` 请求头发送给后端。

预置用户：

- `viewer@example.com`
- `developer@example.com`
- `reviewer@example.com`
- `admin@example.com`

## 核心能力

- 技能列表、筛选、分页和详情页
- 带 `manifest` 和 `SKILL.md` 校验的 ZIP 技能包上传
- 带 zip-slip 防护的安全压缩包检查
- 支持批准和驳回的审核流
- 下载统计和审计日志
- 基于 PostgreSQL 的关键词搜索抽象，后续可扩展为向量检索

## 本地开发

```bash
pnpm install
pnpm dev:api
pnpm dev:web
```

## 测试

```bash
pnpm test
```

## 安全说明

- 在解压前会拒绝存在 ZIP 路径穿越风险的压缩包
- 渲染后的 Markdown 会在入库前进行净化处理
- 上传大小可通过 `MAX_UPLOAD_SIZE_MB` 配置
- API Guard 中实现了 RBAC 权限控制

代码中已经标注后续 TODO，包括病毒扫描、OIDC SSO、语义向量、限流和后台任务。
