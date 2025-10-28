# 项目介绍

这是一个**全栈应用性能监控平台**（APM - Application Performance Monitoring），类似于 Sentry 或 DataDog 的开源实现。采用 Monorepo 架构（基于 Lerna + pnpm + Nx），提供完整的错误追踪、性能监控、分布式追踪和指标收集功能。

## 核心功能

1. **错误监控**：捕获前端/后端异常，支持 SourceMap 反解混淆代码
2. **性能追踪**：Web Vitals（前端）+ 系统指标（后端）
3. **分布式追踪**：Trace/Span 采集，支持链路追踪
4. **指标聚合**：自定义指标收集和统计分析（P50/P95/P99）

## 技术栈

| 技术             | 用途                            |
| ---------------- | ------------------------------- |
| **Lerna + pnpm** | Monorepo 包管理                 |
| **Nx**           | 构建缓存和依赖图分析            |
| **TypeScript**   | 全栈类型安全                    |
| **NestJS**       | 后端服务框架                    |
| **Next.js**      | 前端控制台                      |
| **PostgreSQL**   | 存储原始事件和 Issues           |
| **ClickHouse**   | 高性能时序数据（Spans/Metrics） |
| **source-map**   | SourceMap 反解                  |

## 快速启动

### 1️⃣ 启动监控平台

```bash
# 安装依赖
corepack enable
pnpm install

# 启动数据库（PostgreSQL + ClickHouse）
docker compose -f docker-compose.dev.yml up -d

# 运行数据库迁移
pnpm migration:run

# 启动所有服务（console + ingest + api + processor）
pnpm dev
```

**访问地址**：

- 控制台：http://localhost:3000
- Ingest：http://localhost:4001/health
- API：http://localhost:4002/health

### 2️⃣ 运行前端 Demo

```bash
cd examples/frontend-demo
pnpm install
pnpm dev
# 访问 http://localhost:3001
```

**测试功能**：点击页面上的各个测试按钮，触发错误和性能事件，然后在控制台查看监控数据。

### 3️⃣ 运行后端 Demo

```bash
cd examples/backend-demo
pnpm install
pnpm dev
# API 运行在 http://localhost:3002
```

**测试接口**：

```bash
curl http://localhost:3002/fast         # 快速响应
curl http://localhost:3002/slow         # 慢速响应
curl http://localhost:3002/error/sync   # 触发错误
```

### 4️⃣ 查看监控数据

访问 http://localhost:3000 查看：

- Issues 列表（错误事件）
- Traces 列表（请求追踪）
- 系统健康状态

或通过 API 查询：

```bash
# 查询所有 Issues
curl http://localhost:4002/issues

# 查询最近的 Traces
curl http://localhost:4002/traces/recent?limit=10

# 查询性能指标
curl 'http://localhost:4002/metrics/summary?name=http.server.duration&project=backend-demo&window=15m'
```

## 服务说明

### Ingest Service（4001）

数据接收服务，接收 SDK 上报的所有监控数据。

- 接收错误事件、追踪数据、指标
- 上传和保存 SourceMap 文件
- 将原始事件写入 PostgreSQL
- 将 Spans/Metrics 写入 ClickHouse

### Processor Service

后台处理器，异步消费原始事件。

- 轮询 PostgreSQL 的原始事件
- 使用 SourceMap 反解压缩堆栈
- 计算指纹进行错误分组
- 聚合写入 Issues 表

### API Service（4002）

查询接口服务，为控制台提供数据。

- 查询 Issues 列表
- 查询 Traces 和 Spans
- 查询指标统计

### Console（3000）

Web 控制台，基于 Next.js。

- 展示错误列表
- 展示追踪数据
- 系统健康状态

## SDK 集成

### 浏览器 SDK

```typescript
import { init } from "@monitoring/sdk-browser";

init({
  dsn: "http://localhost:4001",
  project: "my-web-app",
  release: "v1.0.0",
  webVitals: true, // 采集 Web Vitals
  longTasks: true, // 检测长任务
  resources: true, // 追踪资源加载
});
```

### Node.js SDK

```typescript
import {
  init,
  koaTracing,
  startSystemMetrics,
} from "@monitoring/sdk-node";

init({
  dsn: "http://localhost:4001",
  project: "my-api",
  release: "v1.0.0",
});

startSystemMetrics(); // 采集系统指标
app.use(koaTracing()); // HTTP 请求追踪
```

### CLI 工具

上传 SourceMap 文件：

```bash
pnpm -F @monitoring/cli build
INGEST_URL=http://localhost:4001 \
RELEASE=myapp@v1.0.0 \
PROJECT=web \
pnpm -F @monitoring/cli monitoring-cli sourcemap-upload ./dist
```

## 环境变量配置

### 开发环境

开发环境使用默认配置，无需创建环境变量文件即可运行。如需自定义，可复制示例文件：

```bash
cp env.development.example .env.development
```

### 生产环境

生产环境**必须**创建环境变量文件并修改敏感信息：

```bash
cp env.production.example .env
vim .env  # 修改数据库密码等
```

### 主要配置项

```bash
# PostgreSQL 数据库
POSTGRES_URL=postgres://monitoring:password@localhost:5432/monitoring
POSTGRES_PASSWORD=monitoring  # 生产环境请修改

# ClickHouse 数据库
CLICKHOUSE_URL=http://localhost:8123

# 服务端口
INGEST_PORT=4001
API_PORT=4002

# SourceMap 存储目录
SOURCEMAP_DIR=./apps/ingest/data/sourcemaps

# 其他
LOG_LEVEL=info
NODE_ENV=development
```

## 数据库管理

### TypeORM 迁移

```bash
# 运行迁移
pnpm migration:run

# 生成新迁移（修改 entity 后）
cd packages/entities
npm run migration:generate -- -n MigrationName
```

### 查看数据

**PostgreSQL**：

```bash
docker exec -it perf-monitor-postgres-1 psql -U monitoring -d monitoring

# 查看 Issues
SELECT project, title, level, event_count FROM issues;

# 查看原始事件
SELECT id, project, received_at FROM raw_events ORDER BY id DESC LIMIT 5;
```

**ClickHouse**：

```bash
docker exec -it perf-monitor-clickhouse-1 clickhouse-client

# 查看 Spans
SELECT project, name, duration_ms FROM monitoring.spans ORDER BY start_ts DESC LIMIT 5;

# 查看 Metrics
SELECT project, name, value FROM monitoring.metrics ORDER BY ts DESC LIMIT 5;
```

## 包管理

### Monorepo 结构

- **apps/**: 应用服务（console, ingest, api, processor）
- **packages/**: SDK 和工具库
- **examples/**: Demo 项目

### 包分类

- **对外包**：`@monitoring/sdk-browser`, `@monitoring/sdk-node`, `@monitoring/cli`
- **内部包**：`@monitoring/protocol`, `@monitoring/fingerprint`, `@monitoring/utils`, `@monitoring/entities`

### npm 包发布

```bash
pnpm release              # 更新版本号
pnpm publish:from-pkg     # 发布包
```

## 生产部署

```bash
# 1. 配置环境变量
cp env.production.example .env
vim .env  # 修改敏感配置

# 2. 运行部署脚本
./scripts/deploy.sh

# 3. 查看日志
docker-compose -f docker-compose.prod.yml logs -f

# 4. 停止服务
pnpm docker:down
```

## 常见问题

### 服务启动失败？

```bash
# 检查端口占用
lsof -i :3000
lsof -i :4001
lsof -i :4002

# 重启数据库
docker compose -f docker-compose.dev.yml restart
```

### 没有看到监控数据？

1. 确认所有服务都在运行：`pnpm dev`
2. 确认 Processor 正在运行
3. 等待几秒钟让数据处理完成
4. 刷新控制台页面

### 迁移失败？

```bash
# 重置数据库
docker compose -f docker-compose.dev.yml down -v
docker compose -f docker-compose.dev.yml up -d
sleep 10
pnpm migration:run
```

## 下一步

- 🏗️ 查看 [架构文档](./ARCHITECTURE.md) 了解技术细节
- 🚀 查看 [落地清单](./carry-out.md) 了解生产环境改进建议
- 💡 查看 [Demo 代码](../examples/) 学习集成方法
