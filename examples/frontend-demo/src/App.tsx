import { useState } from "react";
import "./App.css";

function App() {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // 测试同步错误
  const throwSyncError = () => {
    throw new Error("这是一个测试同步错误");
  };

  // 测试异步错误
  const throwAsyncError = async () => {
    setLoading(true);
    await new Promise((resolve) =>
      setTimeout(resolve, 1000)
    );
    setLoading(false);
    throw new Error("这是一个测试异步错误");
  };

  // 测试 Promise 拒绝
  const throwPromiseRejection = () => {
    Promise.reject(
      new Error("这是一个未捕获的 Promise 拒绝")
    );
  };

  // 测试未定义错误
  const causeUndefinedError = () => {
    const obj: any = null;
    console.log(obj.property); // 会抛出 TypeError
  };

  // 模拟长任务
  const simulateLongTask = () => {
    setLoading(true);
    const start = Date.now();
    while (Date.now() - start < 300) {
      // 阻塞主线程 300ms
    }
    setLoading(false);
    alert("长任务完成（阻塞了 300ms）");
  };

  // 模拟慢速 API 请求
  const simulateSlowAPI = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        "https://httpbin.org/delay/2"
      );
      const data = await response.json();
      console.log("API 响应:", data);
      alert("慢速 API 请求完成");
    } catch (error) {
      console.error("API 错误:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <h1>前端监控 SDK Demo</h1>

      <div className="card">
        <p>当前计数: {count}</p>
        <button onClick={() => setCount(count + 1)}>
          点击增加计数
        </button>
      </div>

      <div className="card">
        <h2>错误测试</h2>
        <div className="button-group">
          <button
            onClick={throwSyncError}
            className="error-btn"
          >
            触发同步错误
          </button>

          <button
            onClick={() =>
              throwAsyncError().catch(console.error)
            }
            className="error-btn"
            disabled={loading}
          >
            {loading ? "处理中..." : "触发异步错误"}
          </button>

          <button
            onClick={throwPromiseRejection}
            className="error-btn"
          >
            触发 Promise 拒绝
          </button>

          <button
            onClick={causeUndefinedError}
            className="error-btn"
          >
            触发 undefined 错误
          </button>
        </div>
      </div>

      <div className="card">
        <h2>性能测试</h2>
        <div className="button-group">
          <button
            onClick={simulateLongTask}
            className="perf-btn"
            disabled={loading}
          >
            模拟长任务（300ms）
          </button>

          <button
            onClick={simulateSlowAPI}
            className="perf-btn"
            disabled={loading}
          >
            {loading ? "请求中..." : "模拟慢速 API"}
          </button>
        </div>
      </div>

      <div className="info">
        <h3>监控说明</h3>
        <ul>
          <li>✅ 自动捕获所有未捕获的错误</li>
          <li>✅ 自动采集 Web Vitals (LCP, FID, CLS 等)</li>
          <li>✅ 自动追踪长任务（超过 50ms）</li>
          <li>✅ 自动追踪资源加载时间</li>
          <li>📊 查看控制台查看上报日志</li>
          <li>
            🔍 访问 http://localhost:3000 查看监控数据
          </li>
        </ul>
      </div>
    </div>
  );
}

export default App;
