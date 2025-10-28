# 后端监控 Demo

基于 Koa + Node.js SDK 的后端监控示例。

## 快速开始

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev
```

服务将运行在 http://localhost:3002

## API 端点

### 正常端点

- `GET /` - 查看所有可用端点
- `GET /health` - 健康检查
- `GET /fast` - 快速响应接口（~10ms）
- `GET /slow` - 慢速响应接口（~2s，模拟数据库查询）
- `GET /users/:id` - 获取用户信息（带路由参数）

### 错误测试

- `GET /error/sync` - 触发同步错误
- `GET /error/async` - 触发异步错误
- `GET /error/unhandled` - 触发未捕获错误

### 性能测试

- `POST /calculate` - 计算密集任务
  ```bash
  curl -X POST http://localhost:3002/calculate \
    -H "Content-Type: application/json" \
    -d '{"n": 1000000}'
  ```
- `GET /memory-leak` - 模拟内存泄漏（测试用）

## 测试命令

```bash
# 测试快速接口
curl http://localhost:3002/fast

# 测试慢速接口
curl http://localhost:3002/slow

# 触发错误
curl http://localhost:3002/error/sync

# 测试计算任务
curl -X POST http://localhost:3002/calculate \
  -H "Content-Type: application/json" \
  -d '{"n": 5000000}'
```

## 监控功能

✅ 自动追踪所有 HTTP 请求（路由、耗时、状态码）
✅ 自动捕获所有未处理异常
✅ 自动采集系统指标（内存、CPU、事件循环延迟）
✅ 自动生成 Spans（分布式追踪）
✅ 自动生成 Metrics（性能指标）

## 查看监控数据

访问 http://localhost:3000 查看监控控制台
