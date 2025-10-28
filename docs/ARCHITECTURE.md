# 架构文档

## 整体架构

```
┌─────────────────┐
│   Browser SDK   │ ──┐
└─────────────────┘   │
                      │
┌─────────────────┐   │      ┌──────────────┐
│    Node SDK     │ ──┼─────▶│   Ingest     │
└─────────────────┘   │      │   (NestJS)   │
                      │      │   Port 4001  │
┌─────────────────┐   │      └──────┬───────┘
│      CLI        │ ──┘             │
└─────────────────┘                 │
                            ┌───────┼────────┐
                            ▼                ▼
                    ┌──────────────┐  ┌──────────────┐
                    │  PostgreSQL  │  │  ClickHouse  │
                    │ (Events/     │  │ (Spans/      │
                    │  Issues)     │  │  Metrics)    │
                    └──────┬───────┘  └──────┬───────┘
                           │                 │
                           ▼                 │
                    ┌──────────────┐         │
                    │  Processor   │         │
                    │  (Worker)    │         │
                    └──────┬───────┘         │
                           │                 │
                           ▼                 ▼
                    ┌──────────────┐  ┌──────────────┐
                    │  PostgreSQL  │  │  ClickHouse  │
                    │  (Issues)    │  │  (Spans/     │
                    └──────┬───────┘  │   Metrics)   │
                           │          └──────┬───────┘
                           │                 │
                           └────────┬────────┘
                                    ▼
                            ┌──────────────┐
                            │     API      │
                            │   (NestJS)   │
                            │   Port 4002  │
                            └──────┬───────┘
                                   │
                                   ▼
                            ┌──────────────┐
                            │   Console    │
                            │  (Next.js)   │
                            │   Port 3000  │
                            └──────────────┘
```

## 服务说明

### 1. Ingest Service（Port 4001）

**职责**：数据接收与初步存储

**技术栈**：

- NestJS
- TypeORM（PostgreSQL）
- @clickhouse/client

**核心功能**：

- `POST /envelope`：接收监控数据（Events, Spans, Metrics）
- `POST /releases/:release/sourcemaps`：接收 SourceMap 文件
- Events 存入 PostgreSQL `raw_events` 表
- Spans/Metrics 存入 ClickHouse

**模块结构**：

```
src/
├── main.ts
├── app.module.ts
├── database/
│   ├── database.module.ts
│   └── clickhouse.service.ts
├── envelope/
│   ├── envelope.controller.ts
│   └── envelope.service.ts
└── sourcemap/
    ├── sourcemap.controller.ts
    └── sourcemap.storage.ts
```

### 2. Processor（后台 Worker）

**职责**：异步处理原始事件

**技术栈**：

- TypeORM（PostgreSQL）
- source-map

**核心功能**：

- 轮询 `raw_events` 表
- 使用 SourceMap 反解压缩堆栈
- 计算 Fingerprint 进行错误分组
- 聚合写入 `issues` 表

**处理流程**：

1. 从 `raw_events` 获取新事件
2. 解析堆栈信息（如果有 SourceMap）
3. 计算指纹（fingerprint）
4. Upsert 到 `issues` 表
5. 更新 offset

### 3. API Service（Port 4002）

**职责**：查询接口

**技术栈**：

- NestJS
- TypeORM（PostgreSQL）
- @clickhouse/client

**API 端点**：

- `GET /health`：健康检查
- `GET /issues`：查询 Issues 列表
- `GET /traces/recent`：查询最近的 Traces
- `GET /traces/:trace_id`：查询单个 Trace 的 Spans
- `GET /traces/:trace_id/structured`：查询结构化的 Trace 树
- `GET /metrics/summary`：查询指标统计（P50/P95/P99）

**模块结构**：

```
src/
├── main.ts
├── app.module.ts
├── database/
│   ├── database.module.ts
│   └── clickhouse.service.ts
├── issues/
│   ├── issues.controller.ts
│   └── issues.service.ts
├── traces/
│   ├── traces.controller.ts
│   └── traces.service.ts
└── metrics/
    ├── metrics.controller.ts
    └── metrics.service.ts
```

### 4. Console（Port 3000）

**职责**：Web 控制台

**技术栈**：

- Next.js 14
- React 18

**功能**：

- 展示 Issues 列表
- 展示 Traces 列表
- 系统健康状态
- Demo 错误按钮

## 数据库设计

### PostgreSQL 表

#### raw_events

存储原始事件数据

```sql
CREATE TABLE raw_events (
  id BIGSERIAL PRIMARY KEY,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  project TEXT NOT NULL,
  payload JSONB NOT NULL
);
```

#### issues

聚合后的错误 Issue

```sql
CREATE TABLE issues (
  id BIGSERIAL PRIMARY KEY,
  project TEXT NOT NULL,
  fingerprint TEXT NOT NULL,
  title TEXT NOT NULL,
  level TEXT NOT NULL,
  first_seen TIMESTAMPTZ NOT NULL,
  last_seen TIMESTAMPTZ NOT NULL,
  event_count BIGINT NOT NULL DEFAULT 0,
  UNIQUE(project, fingerprint)
);
```

#### processor_state

Processor 的状态记录

```sql
CREATE TABLE processor_state (
  k TEXT PRIMARY KEY,
  v TEXT NOT NULL
);
```

### ClickHouse 表

#### spans

分布式追踪数据

```sql
CREATE TABLE monitoring.spans (
  project String,
  trace_id String,
  span_id String,
  parent_span_id String,
  name String,
  start_ts DateTime64(3, 'UTC'),
  end_ts DateTime64(3, 'UTC'),
  duration_ms Float64,
  attributes String
) ENGINE = MergeTree
ORDER BY (trace_id, start_ts);
```

#### metrics

性能指标数据

```sql
CREATE TABLE monitoring.metrics (
  project String,
  ts DateTime64(3, 'UTC'),
  type String,
  name String,
  value Float64,
  unit String,
  tags Map(String, String)
) ENGINE = MergeTree
ORDER BY (name, ts);
```

## SDK 设计

### Browser SDK (@monitoring/sdk-browser)

**功能**：

- 捕获全局错误和 Promise 拒绝
- 采集 Web Vitals（LCP, FID, CLS）
- 可选采集长任务和资源加载时间
- 上报到 Ingest 服务

**核心模块**：

- `index.ts`：初始化和错误捕获
- `webvitals.ts`：Web Vitals 采集
- `perf.ts`：性能数据采集
- `wire.ts`：数据上报

### Node SDK (@monitoring/sdk-node)

**功能**：

- 捕获未处理异常和 Promise 拒绝
- Koa 中间件（自动追踪 HTTP 请求）
- 采集系统指标（内存、事件循环延迟）
- 上报到 Ingest 服务

**核心模块**：

- `index.ts`：初始化和错误捕获
- `koa.ts`：Koa 中间件
- `system.ts`：系统指标采集
- `wire.ts`：数据上报

## Docker 部署

### 镜像构建策略

采用**多阶段构建**优化镜像大小：

1. **Builder Stage**：安装依赖并构建
2. **Runtime Stage**：只复制必要的运行时文件

### 服务依赖

```yaml
console → api → postgres + clickhouse
ingest → postgres + clickhouse
processor → postgres
```

### 数据卷

- `postgres_data`：PostgreSQL 数据持久化
- `clickhouse_data`：ClickHouse 数据持久化
- `sourcemap_data`：SourceMap 文件存储（共享给 Ingest 和 Processor）

## 性能优化

### 数据库索引

- `issues`：复合唯一索引 `(project, fingerprint)`
- ClickHouse：按 `trace_id` 和 `name` 排序

### 查询优化

- Issues 查询限制 50 条
- Traces 查询支持 limit 参数
- Metrics 使用 ClickHouse 的 `quantile` 函数

### 缓存策略（待实现）

- Redis 缓存热门 Issues
- Redis 缓存 Metrics 聚合结果
- CDN 缓存前端 SDK

## 扩展性

### 水平扩展

- **Ingest**：无状态，可任意扩展副本数
- **API**：无状态，可任意扩展副本数
- **Processor**：单实例（使用 offset 保证幂等）
- **Console**：无状态，可任意扩展副本数

### 数据库扩展

- **PostgreSQL**：支持主从复制
- **ClickHouse**：支持集群部署

## 安全性（待实现）

### 认证

- API Key 认证
- JWT Token 认证

### 授权

- 项目级别权限隔离
- 用户角色管理

### 数据安全

- HTTPS 加密传输
- PII 数据脱敏
- SQL 注入防护（TypeORM 自动防护）

## 监控和可观测性

### 健康检查

所有服务提供 `/health` 端点：

```bash
curl http://localhost:4001/health  # Ingest
curl http://localhost:4002/health  # API
```

### 日志

使用 `@monitoring/utils` 提供的统一日志接口：

```typescript
import { logger } from "@monitoring/utils";
logger.info("message");
logger.error("error message");
```

### 自监控

可以将监控平台自身接入监控（使用 SDK）：

```typescript
// 在 API/Ingest 服务中
import { init, koaTracing } from "@monitoring/sdk-node";
init({
  dsn: "http://localhost:4001",
  project: "monitoring-api",
});
```
