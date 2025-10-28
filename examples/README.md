# 监控平台 Demo 示例

本目录包含前端和后端两个完整的 Demo 项目，用于测试和演示监控平台的功能。

## 📁 目录结构

```
examples/
├── frontend-demo/    # 前端监控 Demo (React + Vite)
└── backend-demo/     # 后端监控 Demo (Node.js + Koa)
```

## 🚀 快速开始

### 前置条件

1. **启动监控平台**（在项目根目录）

   ```bash
   # 1. 启动数据库
   docker compose -f docker-compose.dev.yml up -d

   # 2. 运行数据库迁移
   pnpm migration:run

   # 3. 启动所有监控服务
   pnpm dev
   ```

   服务启动后：

   - Console: http://localhost:3000
   - Ingest: http://localhost:4001
   - API: http://localhost:4002

### 启动前端 Demo

```bash
cd examples/frontend-demo
pnpm install
pnpm dev
```

访问 http://localhost:3001

### 启动后端 Demo

```bash
cd examples/backend-demo
pnpm install
pnpm dev
```

API 运行在 http://localhost:3002

## 📊 测试流程

### 1. 前端监控测试

1. 打开 http://localhost:3001
2. 点击各种测试按钮触发错误和性能事件
3. 打开浏览器控制台查看上报日志
4. 访问 http://localhost:3000 查看监控数据

**测试项目**：

- ✅ 同步/异步错误捕获
- ✅ Promise 拒绝捕获
- ✅ Web Vitals 指标采集
- ✅ 长任务检测
- ✅ API 请求性能

### 2. 后端监控测试

```bash
# 测试正常接口
curl http://localhost:3002/fast
curl http://localhost:3002/slow

# 触发错误
curl http://localhost:3002/error/sync
curl http://localhost:3002/error/async

# 测试计算密集任务
curl -X POST http://localhost:3002/calculate \
  -H "Content-Type: application/json" \
  -d '{"n": 5000000}'

# 测试带参数的路由
curl http://localhost:3002/users/123
```

访问 http://localhost:3000 查看：

- ✅ HTTP 请求追踪（路由、耗时、状态码）
- ✅ 错误捕获和堆栈
- ✅ 系统指标（内存、CPU）
- ✅ 分布式追踪 (Traces/Spans)
- ✅ 性能指标 (Metrics)

## 🔍 监控数据查看

### 控制台（Console）

访问 http://localhost:3000

### API 直接查询

```bash
# 查询 Issues
curl http://localhost:4002/issues

# 查询最近的 Traces
curl http://localhost:4002/traces/recent?limit=10

# 查询指标统计
curl 'http://localhost:4002/metrics/summary?name=http.server.duration&project=backend-demo&window=15m'
```

## 📦 环境变量

两个 Demo 都使用默认配置连接到本地监控服务：

```bash
DSN=http://localhost:4001
PROJECT=frontend-demo 或 backend-demo
RELEASE=1.0.0
```

如需修改，可以在各自的代码中调整 `init()` 配置。

## 🎯 监控功能对比

| 功能       | 前端 Demo  | 后端 Demo   |
| ---------- | ---------- | ----------- |
| 错误捕获   | ✅         | ✅          |
| 异常堆栈   | ✅         | ✅          |
| 性能指标   | Web Vitals | HTTP 耗时   |
| 分布式追踪 | ❌         | ✅ Spans    |
| 系统指标   | ❌         | ✅ 内存/CPU |
| 长任务检测 | ✅         | ❌          |
| 资源追踪   | ✅         | ❌          |

## 📝 注意事项

1. **先启动监控平台**，再启动 Demo 项目
2. **端口占用**：
   - 监控平台：3000 (Console), 4001 (Ingest), 4002 (API)
   - 前端 Demo：3001
   - 后端 Demo：3002
3. **数据清理**：测试完成后可以清空数据库重新开始
   ```bash
   docker compose -f docker-compose.dev.yml down -v
   docker compose -f docker-compose.dev.yml up -d
   pnpm migration:run
   ```

## 🔧 故障排查

### 数据没有上报？

1. 检查监控服务是否运行：`curl http://localhost:4001/health`
2. 检查浏览器控制台是否有错误
3. 检查 Demo 代码中的 DSN 配置

### 看不到监控数据？

1. 确认 Processor 服务正在运行
2. 等待几秒让 Processor 处理事件
3. 刷新 Console 页面

### 数据库连接失败？

1. 检查 Docker 容器状态：`docker ps`
2. 重启数据库：`docker compose -f docker-compose.dev.yml restart`
3. 检查数据库迁移是否完成：`pnpm migration:run`

## 📚 更多资源

- [主项目 README](../../README.md)
- [架构文档](../../docs/ARCHITECTURE.md)
- [迁移指南](../../docs/MIGRATION.md)
