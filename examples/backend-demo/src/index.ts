import Koa from "koa";
import Router from "koa-router";
import bodyParser from "koa-bodyparser";

// 初始化监控 SDK
import {
  init,
  koaTracing,
  startSystemMetrics,
} from "../../../packages/sdk-node/src/index";

init({
  dsn: "http://localhost:4001",
  project: "backend-demo",
  release: "1.0.0",
});

// 启动系统指标采集
startSystemMetrics();

console.log("监控 SDK 已初始化");

const app = new Koa();
const router = new Router();

// 使用监控中间件（会自动追踪所有 HTTP 请求）
app.use(koaTracing());

// 首页
router.get("/", (ctx) => {
  ctx.body = {
    message: "后端监控 Demo API",
    endpoints: [
      "GET  /                - 首页",
      "GET  /health          - 健康检查",
      "GET  /fast            - 快速响应（~10ms）",
      "GET  /slow            - 慢速响应（~2s）",
      "GET  /error/sync      - 触发同步错误",
      "GET  /error/async     - 触发异步错误",
      "GET  /error/unhandled - 触发未捕获错误",
      "POST /calculate       - 计算密集任务",
      "GET  /memory-leak     - 模拟内存泄漏",
      "GET  /users/:id       - 获取用户（带参数）",
    ],
  };
});

// 健康检查
router.get("/health", (ctx) => {
  ctx.body = { status: "ok", timestamp: Date.now() };
});

// 快速接口
router.get("/fast", (ctx) => {
  ctx.body = {
    message: "快速响应",
    data: Array.from({ length: 10 }, (_, i) => i),
  };
});

// 慢速接口（模拟数据库查询）
router.get("/slow", async (ctx) => {
  // 模拟慢速查询
  await new Promise((resolve) => setTimeout(resolve, 2000));
  ctx.body = {
    message: "慢速响应（2秒）",
    data: { users: [] },
  };
});

// 同步错误
router.get("/error/sync", (ctx) => {
  throw new Error("这是一个测试同步错误");
});

// 异步错误
router.get("/error/async", async (ctx) => {
  await new Promise((resolve) => setTimeout(resolve, 100));
  throw new Error("这是一个测试异步错误");
});

// 未捕获错误（不会被 Koa 捕获）
router.get("/error/unhandled", (ctx) => {
  setTimeout(() => {
    throw new Error(
      "这是一个未捕获的错误（在 setTimeout 中）"
    );
  }, 100);
  ctx.body = { message: "错误将在 100ms 后抛出" };
});

// 计算密集任务
router.post("/calculate", bodyParser(), (ctx) => {
  const { n = 1000000 } = ctx.request.body as any;

  const start = Date.now();
  let sum = 0;
  for (let i = 0; i < n; i++) {
    sum += Math.sqrt(i);
  }
  const duration = Date.now() - start;

  ctx.body = {
    result: sum,
    iterations: n,
    duration: `${duration}ms`,
  };
});

// 模拟内存泄漏（仅用于测试）
const leakedData: any[] = [];
router.get("/memory-leak", (ctx) => {
  // 每次请求分配 10MB 数据
  const data = new Array(10 * 1024 * 1024).fill("x");
  leakedData.push(data);

  ctx.body = {
    message: "已分配 10MB 内存（不会释放）",
    totalLeaked: `${(leakedData.length * 10).toFixed(2)}MB`,
    warning: "这是测试功能，生产环境请勿使用",
  };
});

// 带参数的路由
router.get("/users/:id", (ctx) => {
  const { id } = ctx.params;

  if (!id || isNaN(Number(id))) {
    ctx.status = 400;
    ctx.body = { error: "Invalid user ID" };
    return;
  }

  ctx.body = {
    user: {
      id: Number(id),
      name: `User ${id}`,
      email: `user${id}@example.com`,
    },
  };
});

// 错误处理中间件
app.use(async (ctx, next) => {
  try {
    await next();
  } catch (err: any) {
    ctx.status = err.status || 500;
    ctx.body = {
      error: err.message,
      stack:
        process.env.NODE_ENV === "development"
          ? err.stack
          : undefined,
    };

    // 错误会自动被 SDK 捕获
    console.error("Request error:", err);
  }
});

app.use(bodyParser());
app.use(router.routes());
app.use(router.allowedMethods());

const PORT = 3002;
app.listen(PORT, () => {
  console.log(
    `\n🚀 后端 Demo 运行在 http://localhost:${PORT}`
  );
  console.log(
    `📊 访问 http://localhost:3000 查看监控数据\n`
  );
});
