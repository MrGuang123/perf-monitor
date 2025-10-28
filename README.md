# Monitoring Platform

一个**全栈应用性能监控平台**（APM），提供错误追踪、性能监控、分布式追踪和指标收集功能。

## 技术栈

- **Monorepo**: Lerna + pnpm + Nx
- **后端**: NestJS + TypeORM + PostgreSQL + ClickHouse
- **前端**: Next.js
- **部署**: Docker + Docker Compose

## 快速开始

```bash
# 1. 安装依赖
corepack enable
pnpm install

# 2. 启动数据库
docker compose -f docker-compose.dev.yml up -d

# 3. 运行数据库迁移
pnpm migration:run

# 4. 启动所有服务
pnpm dev
```

**访问地址**：

- 控制台：http://localhost:3000
- Ingest：http://localhost:4001/health
- API：http://localhost:4002/health

## 文档

- 📖 [项目介绍](./docs/introduce.md) - 功能介绍、快速启动、环境配置
- 🏗️ [架构文档](./docs/ARCHITECTURE.md) - 技术架构、数据库设计
- 🚀 [落地清单](./docs/carry-out.md) - 生产环境改进建议

## 主要功能

- ✅ 错误监控和分组
- ✅ SourceMap 支持
- ✅ 分布式追踪（Trace/Span）
- ✅ 性能指标采集（Web Vitals + 系统指标）
- ✅ 高性能存储（PostgreSQL + ClickHouse）

## 生产部署

```bash
# 1. 复制环境变量文件
cp env.production.example .env

# 2. 修改敏感配置（数据库密码等）
vim .env

# 3. 部署
./scripts/deploy.sh
```

详见 [项目介绍文档](./docs/introduce.md)
