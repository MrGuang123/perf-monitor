import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

// 初始化监控 SDK
import { init } from "../../packages/sdk-browser/src/index";

init({
  dsn: "http://localhost:4001",
  project: "frontend-demo",
  release: "1.0.0",
  webVitals: true,
  longTasks: true,
  resources: true,
});

console.log("监控 SDK 已初始化");

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
