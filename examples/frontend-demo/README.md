# 前端监控 Demo

基于 React + Vite + Browser SDK 的前端监控示例。

## 快速开始

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev
```

服务将运行在 http://localhost:3001

## 功能展示

### 错误监控

- ✅ 同步错误捕获
- ✅ 异步错误捕获
- ✅ Promise 拒绝捕获
- ✅ TypeError 等运行时错误
- ✅ 自动上报堆栈信息

### 性能监控

- ✅ Web Vitals 自动采集（LCP, FID, CLS, FCP, TTFB）
- ✅ 长任务检测（>50ms）
- ✅ 资源加载时间追踪
- ✅ 页面加载性能分析

### 测试按钮

1. **错误测试**

   - 触发同步错误
   - 触发异步错误
   - 触发 Promise 拒绝
   - 触发 undefined 错误

2. **性能测试**
   - 模拟长任务（阻塞主线程）
   - 模拟慢速 API 请求

## 构建和部署

```bash
# 构建生产版本（会生成 sourcemap）
pnpm build

# 预览生产版本
pnpm preview

# 上传 sourcemap（可选）
INGEST_URL=http://localhost:4001 \
RELEASE=frontend-demo@1.0.0 \
PROJECT=frontend-demo \
pnpm -F @monitoring/cli monitoring-cli sourcemap-upload ./dist
```

## 查看监控数据

访问 http://localhost:3000 查看监控控制台，可以看到：

- 错误事件列表
- Web Vitals 指标
- 资源加载性能
- 长任务记录

## 技术栈

- React 18
- Vite 5
- TypeScript
- @monitoring/sdk-browser
